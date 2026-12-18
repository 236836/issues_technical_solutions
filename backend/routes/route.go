package routes

import (
	"backend/controllers"
	"net/http"

	"github.com/gin-gonic/gin"
)

func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "http://localhost:5173")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}

		c.Next()
	}
}

func SetupRoutes(router *gin.Engine) {
	router.Use(CORSMiddleware())

	api := router.Group("/api")
	{
		// Home
		api.GET("/home", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{
				"status":  "connected",
				"message": "Backend is running and accessible from frontend",
			})
		})

		// Authentication
		api.POST("/register", controllers.Register)
		api.POST("/login", controllers.Login)

		// Issues
		api.POST("/issues", controllers.CreateIssue)
		api.GET("/issues", controllers.ReadIssues)
		api.PUT("/issues/:id", controllers.UpdateIssue)
		api.DELETE("/issues/:id", controllers.DeleteIssue)

		// Categories and Tags
		api.GET("/categories", controllers.GetCategories)
		api.POST("/admin/categories", controllers.CreateCategory)

		api.GET("/tags", controllers.ReadTags)
		api.POST("/admin/tags", controllers.CreateTag)

		// Bookmarks
		api.POST("/bookmarks/:issueId", controllers.AddBookmark)
		api.GET("/bookmarks", controllers.GetBookmarks)
		api.DELETE("/bookmarks/:issueId", controllers.RemoveBookmark)

		// Admin
		api.GET("/admin/users", controllers.GetAdminUsers)
		api.GET("/admin/stats", controllers.GetAdminStats)
		api.GET("/admin/analytics", controllers.GetAdminAnalytics)
	}
}
