package controllers

import (
<<<<<<< HEAD
	"backend/config"
	"backend/models"
=======
>>>>>>> origin/main
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

<<<<<<< HEAD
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
			"reputation": devo.Reputation,
=======
// Data from user
type DevInfo struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

// Array for Users
var Users = make(map[string]DevInfo)

// Register controller
func Register(c *gin.Context) {
	var input DevInfo

	// Reading data for Error
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(400, gin.H{"error": "Invalid Data ....!"})
		return
	}

	// NO empty Fields
	if input.Name == "" || input.Email == "" || input.Password == "" {
		c.JSON(400, gin.H{"error": "All fields are required!"})
		return
	}

	// Existance of Email
	if _, exists := Users[input.Email]; exists {
		c.JSON(400, gin.H{"error": "Email is already registered!"})
		return
	}

	// Hashed the Password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(input.Password), 10)
	if err != nil {
		c.JSON(500, gin.H{"error": "Password not encrypted on Server...!"})
		return
	}
	// Hashed Password Saved
	input.Password = string(hashedPassword)

	// Saved Email
	Users[input.Email] = input

	// Successful Message
	c.JSON(http.StatusOK, gin.H{"message": "Registered successfully!"})
}

// Sign in controllers
func Signin(c *gin.Context) {
	var input struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}

	// Reading data
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(400, gin.H{"error": "Invalid JSON data!"})
		return
	}

	// Check for emptance
	if input.Email == "" || input.Password == "" {
		c.JSON(400, gin.H{"error": "Email and Password are required!"})
		return
	}

	//    User Exist or not
	savedUser, exists := Users[input.Email]
	if !exists {
		c.JSON(401, gin.H{"error": "Email not found!"})
		return
	}

	// Compare the user vs input email , and password
	err := bcrypt.CompareHashAndPassword([]byte(savedUser.Password), []byte(input.Password))
	if err != nil {
		c.JSON(401, gin.H{"error": "Wrong password!"})
		return
	}

	// Token  Generating
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"email": savedUser.Email,
		"exp":   time.Now().Add(24 * time.Hour).Unix(),
	})

	// Signature
	tokenString, err := token.SignedString([]byte("mySecretKey123"))
	if err != nil {
		c.JSON(500, gin.H{"error": "Failed to generate token!"})
		return
	}

	// Step F: Send token & success response
	c.JSON(200, gin.H{
		"message": "Login successful!",
		"token":   tokenString,
		"user": gin.H{
			"name":  savedUser.Name,
			"email": savedUser.Email,
>>>>>>> origin/main
		},
	})
}
