package controllers

import (
	"backend/config"
	"backend/models"
	"fmt"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

// Get logged-in user's ID from JWT token
func getUserID(c *gin.Context) (uint, bool) {
	authHeader := c.GetHeader("Authorization")

	if !strings.HasPrefix(authHeader, "Bearer ") {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "Valid Bearer token is required",
		})
		return 0, false
	}

	tokenString := strings.TrimPrefix(authHeader, "Bearer ")

	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		if token.Method.Alg() != jwt.SigningMethodHS256.Alg() {
			return nil, fmt.Errorf("unexpected signing method")
		}
		return jwtSecretKey, nil
	})

	if err != nil || !token.Valid {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "Invalid or expired token",
		})
		return 0, false
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "Invalid token claims",
		})
		return 0, false
	}

	userID, err := strconv.ParseUint(fmt.Sprint(claims["sub"]), 10, 64)
	if err != nil || userID == 0 {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "Invalid user ID in token",
		})
		return 0, false
	}

	return uint(userID), true
}

// Add issue to bookmarks
func AddBookmark(c *gin.Context) {
	userID, ok := getUserID(c)
	if !ok {
		return
	}

	issueID, err := strconv.Atoi(c.Param("issueId"))
	if err != nil || issueID <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid issue ID"})
		return
	}

	var issue models.Issue

	if err := config.DB.First(&issue, issueID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Issue not found"})
		return
	}

	visibility := strings.ToLower(strings.TrimSpace(issue.Visibility))

	// Only public issues or the user's own private issues can be bookmarked.
	if visibility == "private" && issue.UserID != userID {
		c.JSON(http.StatusForbidden, gin.H{
			"error": "You cannot bookmark another developer's private issue",
		})
		return
	}

	if visibility != "public" && visibility != "private" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Issue has an invalid visibility setting",
		})
		return
	}

	bookmark := models.Bookmark{
		UserID:  userID,
		IssueID: uint(issueID),
	}

	result := config.DB.FirstOrCreate(&bookmark, models.Bookmark{
		UserID:  userID,
		IssueID: uint(issueID),
	})

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": result.Error.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":  "Issue bookmarked successfully",
		"bookmark": bookmark,
	})
}

// Get public and private bookmarks separately
func GetBookmarks(c *gin.Context) {
	userID, ok := getUserID(c)
	if !ok {
		return
	}

	var publicBookmarks []models.Issue
	var privateBookmarks []models.Issue

	// Public issues bookmarked by this user
	publicResult := config.DB.
		Model(&models.Issue{}).
		Joins("JOIN bookmarks ON bookmarks.issue_id = issues.id").
		Where("bookmarks.user_id = ? AND LOWER(issues.visibility) = ?", userID, "public").
		Find(&publicBookmarks)

	if publicResult.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": publicResult.Error.Error(),
		})
		return
	}

	// Only this user's own private issues that they bookmarked
	privateResult := config.DB.
		Model(&models.Issue{}).
		Joins("JOIN bookmarks ON bookmarks.issue_id = issues.id").
		Where(
			"bookmarks.user_id = ? AND issues.user_id = ? AND LOWER(issues.visibility) = ?",
			userID,
			userID,
			"private",
		).
		Find(&privateBookmarks)

	if privateResult.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": privateResult.Error.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"public_bookmarks":  publicBookmarks,
		"private_bookmarks": privateBookmarks,
	})
}

// Remove issue from bookmarks
func RemoveBookmark(c *gin.Context) {
	userID, ok := getUserID(c)
	if !ok {
		return
	}

	issueID, err := strconv.Atoi(c.Param("issueId"))
	if err != nil || issueID <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid issue ID",
		})
		return
	}

	result := config.DB.Where(
		"user_id = ? AND issue_id = ?",
		userID,
		issueID,
	).Delete(&models.Bookmark{})

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": result.Error.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Bookmark removed successfully",
	})
}
