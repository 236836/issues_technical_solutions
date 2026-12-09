<<<<<<< HEAD
package controllers

import (
	"backend/config"
	"backend/models"

	"github.com/gin-gonic/gin"
)

// Creating issue
func CreateIssue(c *gin.Context) {
	var issue models.Issue

	if err := c.ShouldBindJSON(&issue); err != nil {
		c.JSON(400, gin.H{
			"error":   "Invalid issue data",
			"message": err.Error(),
		})
		return
	}

	if err := config.DB.Create(&issue).Error; err != nil {
		c.JSON(400, gin.H{
			"error": "Failed to create issue in database",
		})
		return
	}

	c.JSON(200, gin.H{
		"message": "Issue created successfully",
		"issue":   issue,
	})
}

// Reading and filtering issues
func ReadIssues(c *gin.Context) {

	var issues []models.Issue

	query := config.DB.Model(&models.Issue{})

	// Filter by category name
	category := c.Query("category")

	if category != "" {
		query = query.Where("category = ?", category)
	}

	// Filter by priority
	priority := c.Query("priority")

	if priority != "" {
		query = query.Where("priority = ?", priority)
	}

	// Search issues by title
	search := c.Query("search")

	if search != "" {
		query = query.Where(
			"issue_title ILIKE ?",
			"%"+search+"%",
		)
	}

	// Filter by technology tag
	tag := c.Query("tag")

	if tag != "" {
		query = query.Where(
			"technology_tags ILIKE ?",
			"%"+tag+"%",
		)
	}

	// Get issues from database
	if err := query.Find(&issues).Error; err != nil {
		c.JSON(500, gin.H{
			"error": "Failed to load issues",
		})
		return
	}

	c.JSON(200, issues)
}

// Updating issue
func UpdateIssue(c *gin.Context) {
	var issue models.Issue

	if err := config.DB.First(&issue, c.Param("id")).Error; err != nil {
		c.JSON(404, gin.H{"error": "Issue not found"})
		return
	}

	if err := c.ShouldBindJSON(&issue); err != nil {
		c.JSON(400, gin.H{"error": err.Error()})
		return
	}

	config.DB.Save(&issue)

	c.JSON(200, issue)
}

// Deleting issue
func DeleteIssue(c *gin.Context) {
	if err := config.DB.Delete(&models.Issue{}, c.Param("id")).Error; err != nil {
		c.JSON(400, gin.H{"error": "Failed to delete issue"})
		return
	}

	c.JSON(200, gin.H{
		"message": "Deleted successfully",
	})
}
=======

package controllers

import (
    "backend/config"
    "backend/models"
    "github.com/gin-gonic/gin"
)

//  Creating any issue 
func CreateIssue (c *gin.Context){
	 var issues models.Issue

	 if err := c.ShouldBindJSON(&issues); err !=nil{
		c.JSON(400, gin.H{"error ": err})
		return 
	 }
	 if err := config.DB.Create(&issues) ; err !=nil{
		c.JSON(400, gin.H{"error ": "Failed to Create data in DB..."})
		return
	 }

	//  Reading issues 
	func ReadIssues (c *gin.Context){
		 var readIssue []models.Issue

		config.DB.Where("priority = ?" , c.Query("priority")).Find(&issues)
		c.JSON(200, gin.H{"message ": issues})
	}  

	// For Updation 
func UpdateIssue(c *gin.Context) {
    var issue models.Issue
    config.DB.First(&issue, c.Param("id"))
    c.ShouldBindJSON(&issue)
    config.DB.Save(&issue)
    c.JSON(200, issue)
}


//  For Deletiom
func DeleteIssue(c *gin.Context) {
    config.DB.Delete(&models.Issue{}, c.Param("id"))
    c.JSON(200, gin.H{"message": "Deleted"})
}

	 c.JSON(200, gin.H{
		"message ": "Issues Created"
	 })



}
>>>>>>> origin/main
