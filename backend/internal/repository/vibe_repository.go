package repository

import (
	"context"
	"database/sql"

	"workshop-backend/internal/models"
)

type VibeRepository struct {
	db *sql.DB
}

func NewVibeRepository(db *sql.DB) *VibeRepository {
	return &VibeRepository{db: db}
}

func (r *VibeRepository) CreateVibe(ctx context.Context, v *models.Vibe) error {
	const query = `
		INSERT INTO vibes (mood_name, aura_color, is_custom, user_id)
		VALUES ($1, $2, $3, $4)
		RETURNING id, created_at, updated_at
	`

	return r.db.QueryRowContext(
		ctx,
		query,
		v.MoodName,
		v.AuraColor,
		v.IsCustom,
		v.UserID,
	).Scan(&v.ID, &v.CreatedAt, &v.UpdatedAt)
}

