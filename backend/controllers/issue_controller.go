
package controllers

import (
	"backend/config"
	"backend/models"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// Creating an issue
func CreateIssue(c *gin.Context) {
	// Get logged-in user's ID
	userID, ok := getUserID(c)
	if !ok {
		return
	}

	var issue models.Issue

	if err := c.ShouldBindJSON(&issue); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "Invalid issue data",
			"message": err.Error(),
		})
		return
	}

	// Set issue owner from the JWT token
	issue.UserID = userID

	// Set default visibility
	issue.Visibility = strings.ToLower(strings.TrimSpace(issue.Visibility))

	if issue.Visibility == "" {
		issue.Visibility = "public"
	}

	// Validate visibility
	if issue.Visibility != "public" && issue.Visibility != "private" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Visibility must be public or private",
		})
		return
	}

	// Save issue and update reputation in one transaction
	err := config.DB.Transaction(func(tx *gorm.DB) error {

		// Save issue
		if err := tx.Create(&issue).Error; err != nil {
			return err
		}

		// Add 5 reputation points to the issue owner
		result := tx.Model(&models.Devo{}).
			Where("id = ?", userID).
			UpdateColumn(
				"reputation",
				gorm.Expr("reputation + ?", 5),
			)

		if result.Error != nil {
			return result.Error
		}

		if result.RowsAffected == 0 {
			return gorm.ErrRecordNotFound
		}

		return nil
	})

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to create issue or update reputation",
		})
		return
	}

	// Return updated reputation
	var developer models.Devo

	config.DB.Select("id", "reputation").
		First(&developer, userID)

	c.JSON(http.StatusCreated, gin.H{
		"message":    "Issue created successfully",
		"issue":      issue,
		"reputation": developer.Reputation,
	})
}

// Reading and filtering issues
func ReadIssues(c *gin.Context) {
	userID, ok := getUserID(c)
	if !ok {
		return
	}

	var issues []models.Issue

	query := config.DB.Model(&models.Issue{}).
		Where("visibility = ? OR user_id = ?", "public", userID)

	category := c.Query("category")
	if category != "" {
		query = query.Where("category = ?", category)
	}

	priority := c.Query("priority")
	if priority != "" {
		query = query.Where("priority = ?", priority)
	}

	search := c.Query("search")
	if search != "" {
		query = query.Where("issue_title ILIKE ?", "%"+search+"%")
	}

	tag := c.Query("tag")
	if tag != "" {
		query = query.Where("technology_tags ILIKE ?", "%"+tag+"%")
	}

	if err := query.Find(&issues).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to load issues",
		})
		return
	}

	c.JSON(http.StatusOK, issues)
}

// Updating an issue
func UpdateIssue(c *gin.Context) {
	userID, ok := getUserID(c)
	if !ok {
		return
	}

	var issue models.Issue

	if err := config.DB.First(&issue, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Issue not found",
		})
		return
	}

	if issue.UserID != userID {
		c.JSON(http.StatusForbidden, gin.H{
			"error": "You are not allowed to update this issue",
		})
		return
	}

	if err := c.ShouldBindJSON(&issue); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	issue.UserID = userID

	issue.Visibility = strings.ToLower(strings.TrimSpace(issue.Visibility))

	if issue.Visibility == "" {
		issue.Visibility = "public"
	}

	if issue.Visibility != "public" && issue.Visibility != "private" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Visibility must be public or private",
		})
		return
	}

	if err := config.DB.Save(&issue).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to update issue",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Issue updated successfully",
		"issue":   issue,
	})
}

// Deleting an issue
func DeleteIssue(c *gin.Context) {
	userID, ok := getUserID(c)
	if !ok {
		return
	}

	var issue models.Issue

	if err := config.DB.First(&issue, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Issue not found",
		})
		return
	}

	if issue.UserID != userID {
		c.JSON(http.StatusForbidden, gin.H{
			"error": "You are not allowed to delete this issue",
		})
		return
	}

	if err := config.DB.Delete(&issue).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to delete issue",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Issue deleted successfully",
	})
}
