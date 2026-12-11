package models

import "time"

type Devo struct {
	ID         uint      `gorm:"primaryKey" json:"id"`
	Name       string    `json:"name"`
	Username   string    `gorm:"unique" json:"username"`
	Email      string    `gorm:"unique" json:"email"`
	Password   string    `json:"-"`
	Bio        string    `json:"bio"`
	Role       string    `json:"role"`
AccountType string    `json:"account_type" gorm:"not null;default:user"`
	Reputation int       `json:"reputation"`
	CreatedAt  time.Time `json:"createdAt"`
}
