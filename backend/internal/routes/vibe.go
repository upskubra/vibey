package routes

import (
	"encoding/json"
	"net/http"
	"regexp"
	"strings"

	"workshop-backend/internal/models"
	"workshop-backend/internal/repository"
)

var (
	hexColorRe = regexp.MustCompile(`(?i)^#[0-9a-f]{6}$`)
	// Allowed non-custom moods from Story 1.
	allowedPresetMoods = map[string]struct{}{
		"Main Character": {},
		"Locked In":      {},
		"Zero Battery":   {},
		"Chaos Mode":     {},
		"Cozy":           {},
	}
)

func RegisterVibeRoutes(mux *http.ServeMux, repo *repository.VibeRepository) {
	mux.HandleFunc("/api/vibe", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		if r.Method != http.MethodPost {
			w.WriteHeader(http.StatusMethodNotAllowed)
			return
		}

		var req models.VibeRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, "invalid request body", http.StatusBadRequest)
			return
		}

		req.MoodName = strings.TrimSpace(req.MoodName)
		req.AuraColor = strings.TrimSpace(req.AuraColor)

		if req.MoodName == "" || req.AuraColor == "" || req.UserID == 0 {
			http.Error(w, "missing required fields", http.StatusBadRequest)
			return
		}

		if len(req.MoodName) > 20 {
			http.Error(w, "mood_name must be at most 20 characters", http.StatusBadRequest)
			return
		}

		if !hexColorRe.MatchString(req.AuraColor) {
			http.Error(w, "aura_color must be a valid hex code (#rrggbb)", http.StatusBadRequest)
			return
		}

		if !req.IsCustom {
			if _, ok := allowedPresetMoods[req.MoodName]; !ok {
				http.Error(w, "invalid preset mood name", http.StatusBadRequest)
				return
			}
		}

		vibe := &models.Vibe{
			MoodName:  req.MoodName,
			AuraColor: req.AuraColor,
			IsCustom:  req.IsCustom,
			UserID:    req.UserID,
		}

		if err := repo.CreateVibe(r.Context(), vibe); err != nil {
			http.Error(w, "failed to save vibe", http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusCreated)

		_ = json.NewEncoder(w).Encode(map[string]any{
			"message": "Aura Updated!",
			"vibe":    vibe,
		})
	})
}

