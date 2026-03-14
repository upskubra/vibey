package models

import "time"

type User struct {
	ID        int64     `json:"id"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"created_at"`
}

type FriendStatus string

const (
	FriendStatusPending  FriendStatus = "pending"
	FriendStatusAccepted FriendStatus = "accepted"
	FriendStatusDeclined FriendStatus = "declined"
)

type Friend struct {
	ID        int64        `json:"id"`
	SenderID  int64        `json:"sender_id"`
	ReceiverID int64       `json:"receiver_id"`
	Status    FriendStatus `json:"status"`
	CreatedAt time.Time    `json:"created_at"`
}

type FriendWithVibe struct {
	FriendID int64  `json:"friend_id"`
	UserID   int64  `json:"user_id"`
	Name     string `json:"name"`

	MoodName  *string `json:"mood_name,omitempty"`
	AuraColor *string `json:"aura_color,omitempty"`
}

