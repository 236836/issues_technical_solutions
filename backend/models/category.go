package models

import "gorm.io/gorm"

type Category struct {
	gorm.Model
    ID          string   `json:"id" gorm:"primaryKey"`
    Name        string   `json:"name"`
    Icon        string   `json:"icon"`
    Description string   `json:"description"`
    Tags        []string `json:"tags" gorm:"serializer:json;type:jsonb"`
}
