package controllers

import (
	"backend/config"
	"backend/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

var jwtSecretKey = []byte("mySecretKey123")

// Register creates a new Devo user in PostgreSQL
func Register(c *gin.Context) {
	var input struct {
		Name     string `json:"name"`
		Username string `json:"username"`
		Email    string `json:"email"`
		Password string `json:"password"`
		Bio      string `json:"bio"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request body"})
		return
	}

	if input.Username == "" || input.Email == "" || input.Password == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Username, email, and password are required"})
		return
	}

	// Hash password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
		return
	}

	newDevo := models.Devo{
		Name:       input.Name,
		Username:   input.Username,
		Email:      input.Email,
		Password:   string(hashedPassword),
		Bio:        input.Bio,
		Role:       "Full Stack Developer",
		AccountType: "user",	
	Reputation: 10,
		CreatedAt:  time.Now(),
	}

	// Save to PostgreSQL
	result := config.DB.Create(&newDevo)
	if result.Error != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Username or email already exists"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "User registered successfully",
		"user": gin.H{
			"id":         newDevo.ID,
			"name":       newDevo.Name,
			"username":   newDevo.Username,
			"email":      newDevo.Email,
			"bio":        newDevo.Bio,
			"role":       newDevo.Role,
			"account_type": newDevo.AccountType,
			"reputation": newDevo.Reputation,
		},
	})
}

// Login verifies credentials and issues a JWT token
func Login(c *gin.Context) {
	var input struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request body"})
		return
	}

	var devo models.Devo
	// Look up by username or email
	result := config.DB.Where("username = ? OR email = ?", input.Username, input.Username).First(&devo)
	if result.Error != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid username or password"})
		return
	}

	// Verify password
	err := bcrypt.CompareHashAndPassword([]byte(devo.Password), []byte(input.Password))
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid username or password"})
		return
	}

	// Create JWT token
	tokenClaims := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub": devo.ID,
		 "account_type": devo.AccountType,
		"exp": time.Now().Add(time.Hour * 72).Unix(),
	})

	tokenString, err := tokenClaims.SignedString(jwtSecretKey)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create authentication token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Login successful",
		"token":   tokenString,
		"user": gin.H{
			"id":         devo.ID,
			"name":       devo.Name,
			"username":   devo.Username,
			"email":      devo.Email,
			"bio":        devo.Bio,
			"role":       devo.Role,
			"account_type": devo.AccountType,
			"reputation": devo.Reputation,
		},
	})
}
