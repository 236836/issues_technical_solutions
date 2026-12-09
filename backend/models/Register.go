package models

<<<<<<< HEAD
import "time"

type Devo struct {
	ID         uint      `gorm:"primaryKey" json:"id"`
	Name       string    `json:"name"`
	Username   string    `gorm:"unique" json:"username"`
	Email      string    `gorm:"unique" json:"email"`
	Password   string    `json:"-"`
	Bio        string    `json:"bio"`
	Role       string    `json:"role"`
	Reputation int       `json:"reputation"`
	CreatedAt  time.Time `json:"createdAt"`
=======
import (
	"gorm.io/gorm"
)

type Devo struct {
	gorm.Model
	Name     string `gorm:"not null" json:"name" binding:"required"`
	Password string `gorm:"not null" json:"password" binding:"required,min=8"`
	Role     string `gorm:"default:user" json:"role"`
>>>>>>> origin/main
}
