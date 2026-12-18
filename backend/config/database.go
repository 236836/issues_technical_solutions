package config

import (
	"fmt"
	"os"

	"backend/models"

	"github.com/joho/godotenv"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func ConnectDB() {

	// Load environment variables
	err := godotenv.Load(".env")
	if err != nil {
		panic("Error loading .env file")
	}

	// Database connection
	dsn := fmt.Sprintf(
		"host=%s user=%s password=%s dbname=%s port=%s sslmode=%s",
		os.Getenv("DB_HOST"),
		os.Getenv("DB_USER"),
		os.Getenv("DB_PASSWORD"),
		os.Getenv("DB_NAME"),
		os.Getenv("DB_PORT"),
		os.Getenv("DB_SSLMODE"),
	)

	var dbErr error

	DB, dbErr = gorm.Open(postgres.Open(dsn), &gorm.Config{})

	if dbErr != nil {
		panic(fmt.Sprintf("Database connection failed: %v", dbErr))
	}

	fmt.Println("Database Connected Successfully!")

	// Create database tables automatically
	err = DB.AutoMigrate(
		&models.Issue{},
		&models.Category{},
	)

	if err != nil {
		panic(fmt.Sprintf("Database migration failed: %v", err))
	}

	fmt.Println("Database Tables Created Successfully!")
}
