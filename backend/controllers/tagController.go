package controllers

import (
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
		c.JSON(500, gin.H{"error": "Failed to load tags"})
		return
	}

	tagCounts := make(map[string]int)

	// Read tags from every issue
	for _, issue := range issues {

		tags := strings.Split(issue.Technology_Tags, ",")

		for _, tag := range tags {

			tag = strings.TrimSpace(tag)

			if tag != "" {
				tagCounts[tag]++
			}
		}
	}

	var result []TagResponse

	for name, count := range tagCounts {

		result = append(result, TagResponse{
			Name:       name,
			UsageCount: count,
		})
	}

	c.JSON(200, result)
}
