package models

import "time"

type Bookmark struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	UserID    uint      `gorm:"uniqueIndex:idx_user_issue" json:"user_id"`
	IssueID   uint      `gorm:"uniqueIndex:idx_user_issue" json:"issue_id"`
	CreatedAt time.Time `json:"created_at"`
}
