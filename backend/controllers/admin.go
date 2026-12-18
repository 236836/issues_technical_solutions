package controllers

import (
	"net/http"

	"backend/config"
	"backend/models"

	"github.com/gin-gonic/gin"
)

func checkAdmin(c *gin.Context) bool {
	userID, authenticated := getUserID(c)

	if !authenticated {
		return false
	}

	var user models.Devo

	err := config.DB.Where(
		"id = ? AND deleted_at IS NULL",
		userID,
	).First(&user).Error

	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "User not found",
		})
		return false
	}

	if user.AccountType != "admin" {
		c.JSON(http.StatusForbidden, gin.H{
			"error": "Admin access required",
		})
		return false
	}

	return true
}

func GetAdminUsers(c *gin.Context) {
	if !checkAdmin(c) {
		return
	}

	var users []models.Devo

	if err := config.DB.
		Where("deleted_at IS NULL").
		Order("created_at DESC").
		Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load developers"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"users": users})
}

func GetAdminStats(c *gin.Context) {
	if !checkAdmin(c) {
		return
	}

	var totalUsers int64
	var totalIssues int64
	var publicIssues int64
	var privateIssues int64
	var totalCategories int64

	config.DB.Model(&models.Devo{}).
		Where("deleted_at IS NULL").
		Count(&totalUsers)

	config.DB.Model(&models.Issue{}).Count(&totalIssues)
	config.DB.Model(&models.Issue{}).
		Where("visibility = ?", "public").
		Count(&publicIssues)
	config.DB.Model(&models.Issue{}).
		Where("visibility = ?", "private").
		Count(&privateIssues)
	config.DB.Model(&models.Category{}).Count(&totalCategories)

	c.JSON(http.StatusOK, gin.H{
		"totalUsers":      totalUsers,
		"totalIssues":     totalIssues,
		"publicIssues":    publicIssues,
		"privateIssues":   privateIssues,
		"totalCategories": totalCategories,
	})
}

func GetAdminAnalytics(c *gin.Context) {
	if !checkAdmin(c) {
		return
	}

	var priorityDistribution []gin.H
	var categoryDistribution []gin.H
	var languageDistribution []gin.H
	var visibilityDistribution []gin.H
	var topDevelopers []models.Devo

	config.DB.Model(&models.Issue{}).
		Select("priority AS name, COUNT(*) AS count").
		Group("priority").
		Scan(&priorityDistribution)

	config.DB.Model(&models.Issue{}).
		Select("category AS name, COUNT(*) AS count").
		Group("category").
		Scan(&categoryDistribution)

	config.DB.Model(&models.Issue{}).
		Select("primary_language AS name, COUNT(*) AS count").
		Group("primary_language").
		Scan(&languageDistribution)

	config.DB.Model(&models.Issue{}).
		Select("visibility AS name, COUNT(*) AS count").
		Group("visibility").
		Scan(&visibilityDistribution)

	config.DB.Model(&models.Devo{}).
		Where("deleted_at IS NULL").
		Order("reputation DESC").
		Limit(5).
		Find(&topDevelopers)

	c.JSON(http.StatusOK, gin.H{
		"priorityDistribution":   priorityDistribution,
		"categoryDistribution":   categoryDistribution,
		"languageDistribution":   languageDistribution,
		"visibilityDistribution": visibilityDistribution,
		"topDevelopers":          topDevelopers,
	})
}
