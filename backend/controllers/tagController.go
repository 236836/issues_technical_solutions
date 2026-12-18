package controllers

import (
	"net/http"
	"strings"

	"backend/config"
	"backend/models"

	"github.com/gin-gonic/gin"
)

type TagResponse struct {
	Name       string `json:"name"`
	UsageCount int    `json:"usageCount"`
}

func ReadTags(c *gin.Context) {
	var issues []models.Issue
	if err := config.DB.Find(&issues).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load tags"})
		return
	}

	tagCounts := make(map[string]int)

	for _, issue := range issues {
		for _, tag := range strings.Split(issue.Technology_Tags, ",") {
			tag = strings.TrimSpace(tag)
			if tag != "" {
				tagCounts[tag]++
			}
		}
	}

	var savedTags []models.Tag
	if err := config.DB.Find(&savedTags).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load saved tags"})
		return
	}

	for _, tag := range savedTags {
		if _, exists := tagCounts[tag.Name]; !exists {
			tagCounts[tag.Name] = 0
		}
	}

	result := make([]TagResponse, 0, len(tagCounts))
	for name, count := range tagCounts {
		result = append(result, TagResponse{
			Name:       name,
			UsageCount: count,
		})
	}

	c.JSON(http.StatusOK, result)
}

func CreateTag(c *gin.Context) {
	if !checkAdmin(c) {
		return
	}

	var input struct {
		Name string `json:"name"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid tag data"})
		return
	}

	input.Name = strings.TrimSpace(input.Name)
	if input.Name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tag name is required"})
		return
	}

	var existing models.Tag
	if err := config.DB.Where("LOWER(name) = LOWER(?)", input.Name).
		First(&existing).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Tag already exists"})
		return
	}

	tag := models.Tag{Name: input.Name}

	if err := config.DB.Create(&tag).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Tag created successfully",
		"tag":     tag,
	})
}
