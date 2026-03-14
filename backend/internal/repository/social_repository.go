package repository

import (
	"context"
	"database/sql"
	"strings"

	"workshop-backend/internal/models"
)

type SocialRepository struct {
	db *sql.DB
}

func NewSocialRepository(db *sql.DB) *SocialRepository {
	return &SocialRepository{db: db}
}

// EnsureUser makes sure a user with the given ID exists.
// For demo purposes we auto-insert a user row if missing.
func (r *SocialRepository) EnsureUser(ctx context.Context, id int64, name string) error {
	const q = `
INSERT INTO users (id, name)
VALUES ($1, $2)
ON CONFLICT (id) DO NOTHING;
`
	_, err := r.db.ExecContext(ctx, q, id, name)
	return err
}

func (r *SocialRepository) SearchUsers(ctx context.Context, name string) ([]models.User, error) {
	name = strings.TrimSpace(name)
	if name == "" {
		return []models.User{}, nil
	}

	const q = `
SELECT id, name, created_at
FROM users
WHERE LOWER(name) LIKE LOWER($1)
ORDER BY name ASC
LIMIT 20;
`

	rows, err := r.db.QueryContext(ctx, q, "%"+name+"%")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var users []models.User
	for rows.Next() {
		var u models.User
		if err := rows.Scan(&u.ID, &u.Name, &u.CreatedAt); err != nil {
			return nil, err
		}
		users = append(users, u)
	}

	return users, rows.Err()
}

func (r *SocialRepository) CreateFriendRequest(ctx context.Context, senderID, receiverID int64) (*models.Friend, error) {
	const q = `
INSERT INTO friends (sender_id, receiver_id, status)
VALUES ($1, $2, 'pending')
RETURNING id, sender_id, receiver_id, status, created_at;
`

	var f models.Friend
	if err := r.db.QueryRowContext(ctx, q, senderID, receiverID).Scan(
		&f.ID,
		&f.SenderID,
		&f.ReceiverID,
		&f.Status,
		&f.CreatedAt,
	); err != nil {
		return nil, err
	}

	return &f, nil
}

func (r *SocialRepository) UpdateFriendStatus(ctx context.Context, id int64, status models.FriendStatus) error {
	const q = `
UPDATE friends
SET status = $2
WHERE id = $1;
`
	_, err := r.db.ExecContext(ctx, q, id, status)
	return err
}

// FriendsWithLatestVibe returns all accepted friends of userID and their latest vibe.
func (r *SocialRepository) FriendsWithLatestVibe(ctx context.Context, userID int64) ([]models.FriendWithVibe, error) {
	const q = `
WITH rel AS (
    SELECT
        f.id,
        CASE
            WHEN f.sender_id = $1 THEN f.receiver_id
            ELSE f.sender_id
        END AS friend_user_id
    FROM friends f
    WHERE (f.sender_id = $1 OR f.receiver_id = $1)
      AND f.status = 'accepted'
),
latest_vibes AS (
    SELECT DISTINCT ON (user_id)
        user_id,
        mood_name,
        aura_color,
        created_at
    FROM vibes
    ORDER BY user_id, created_at DESC
)
SELECT
    rel.id AS friend_id,
    u.id AS user_id,
    u.name,
    lv.mood_name,
    lv.aura_color
FROM rel
JOIN users u ON u.id = rel.friend_user_id
LEFT JOIN latest_vibes lv ON lv.user_id = u.id
ORDER BY u.name ASC;
`

	rows, err := r.db.QueryContext(ctx, q, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var out []models.FriendWithVibe
	for rows.Next() {
		var f models.FriendWithVibe
		if err := rows.Scan(
			&f.FriendID,
			&f.UserID,
			&f.Name,
			&f.MoodName,
			&f.AuraColor,
		); err != nil {
			return nil, err
		}
		out = append(out, f)
	}

	return out, rows.Err()
}

