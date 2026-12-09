package models

import "gorm.io/gorm"

type Snippets struct {
	gorm.Model

	IssueID     uint
	Code        string
	Title       string `json:"title" binding:"required,min=3,max=100"`
	Stack       string `json:"stack" binding:"required"`
	Description string `json:"description" binding:"required,min=10"`
}
