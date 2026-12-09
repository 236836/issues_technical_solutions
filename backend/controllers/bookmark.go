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
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid issue ID",
		})
		return
	}

	var issue models.Issue

	if err := config.DB.First(&issue, issueID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Issue not found",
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

// Get logged-in user's bookmarks
func GetBookmarks(c *gin.Context) {
	userID, ok := getUserID(c)
	if !ok {
		return
	}

	var bookmarks []models.Bookmark

	result := config.DB.Where("user_id = ?", userID).Find(&bookmarks)

	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": result.Error.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"bookmarks": bookmarks,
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
