package controllers

import (
	"fmt"
	"net/http"
	"strings"
	"time"

	"backend/config"
	"backend/models"

	"github.com/gin-gonic/gin"
)

func GetCategories(c *gin.Context) {
	var categories []models.Category

	if err := config.DB.Find(&categories).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	response := make([]gin.H, 0)

	for _, category := range categories {
		var count int64

		config.DB.Model(&models.Issue{}).
			Where("category = ?", category.Name).
			Count(&count)

		response = append(response, gin.H{
			"id":          category.ID,
			"name":        category.Name,
			"icon":        category.Icon,
			"description": category.Description,
			"tags":        category.Tags,
			"count":       count,
		})
	}

	c.JSON(http.StatusOK, response)
}

func CreateCategory(c *gin.Context) {
	if !checkAdmin(c) {
		return
	}

	var input struct {
		Name        string `json:"name"`
		Description string `json:"description"`
		Icon        string `json:"icon"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid category data"})
		return
	}

	input.Name = strings.TrimSpace(input.Name)
	if input.Name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Category name is required"})
		return
	}

	var existing models.Category
	if err := config.DB.Where("LOWER(name) = LOWER(?)", input.Name).
		First(&existing).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Category already exists"})
		return
	}

	category := models.Category{
		ID:          fmt.Sprintf("category-%d", time.Now().UnixNano()),
		Name:        input.Name,
		Description: strings.TrimSpace(input.Description),
		Icon:        strings.TrimSpace(input.Icon),
		Tags:        []string{},
	}

	if err := config.DB.Create(&category).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":  "Category created successfully",
		"category": category,
	})
}
