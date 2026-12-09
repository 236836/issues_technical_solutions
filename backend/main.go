package main

import (
<<<<<<< HEAD
	"log"
	"os"

	"backend/config"
	"backend/models"
	"backend/routes"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	// Load .env file
	err := godotenv.Load()
	if err != nil {
		log.Println("Notice: No .env file found, using system environment variables")
	}

	// Connect to PostgreSQL database
	config.ConnectDB()

	// Migrate only the Devo model
	// Migrate database models
	err = config.DB.AutoMigrate(
		&models.Devo{},
		&models.Bookmark{},
	)

	if err != nil {
		log.Fatalf("Database migration failed: %v", err)
	}

	// Create Gin router and apply routes
	router := gin.Default()
	routes.SetupRoutes(router)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server starting on port %s...", port)
	err = router.Run(":" + port)
	if err != nil {
		log.Fatalf("Server failed to run: %v", err)
	}
=======
	"backend/config"
	"backend/models"
	"fmt"
)

func main() {

	config.ConnectDB()

	config.DB.AutoMigrate(&models.Devo{})

	fmt.Println("Table Migration Successful .... Created")
>>>>>>> origin/main
}
