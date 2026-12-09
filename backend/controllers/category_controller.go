package controllers

import (
	"backend/config"
	"backend/models"

	"github.com/gin-gonic/gin"
)

type CategoryResponse struct {
	ID         uint   `json:"id"`
	Name       string `json:"name"`
	IssueCount int64  `json:"issueCount"`
}

func ReadCategories(c *gin.Context) {

	var categories []models.Category

	if err := config.DB.Find(&categories).Error; err != nil {
		c.JSON(500, gin.H{"error": "Failed to load categories"})
		return
	}

	var result []CategoryResponse

	for _, category := range categories {

		var count int64

		config.DB.Model(&models.Issue{}).
			Where("category = ?", category.Name).
			Count(&count)

		result = append(result, CategoryResponse{
			ID:         category.ID,
			Name:       category.Name,
			IssueCount: count,
		})
	}

	c.JSON(200, result)
}
