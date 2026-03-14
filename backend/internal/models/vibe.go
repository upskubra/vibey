package models

import "time"

type Vibe struct {
	ID        int64     `json:"id"`
	UserID    int64     `json:"user_id"`
	MoodName  string    `json:"mood_name"`
	AuraColor string    `json:"aura_color"`
	IsCustom  bool      `json:"is_custom"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type VibeRequest struct {
	MoodName  string `json:"mood_name"`
	AuraColor string `json:"aura_color"`
	IsCustom  bool   `json:"is_custom"`
	UserID    int64  `json:"user_id"`
}

