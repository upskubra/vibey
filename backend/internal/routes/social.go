package routes

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"workshop-backend/internal/models"
	"workshop-backend/internal/repository"
)

func RegisterSocialRoutes(mux *http.ServeMux, repo *repository.SocialRepository) {
	mux.HandleFunc("/api/search/users", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		if r.Method != http.MethodGet {
			w.WriteHeader(http.StatusMethodNotAllowed)
			return
		}

		name := strings.TrimSpace(r.URL.Query().Get("q"))
		users, err := repo.SearchUsers(r.Context(), name)
		if err != nil {
			http.Error(w, "failed to search users", http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"items": users,
		})
	})

	mux.HandleFunc("/api/friends", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		switch r.Method {
		case http.MethodPost:
			var body struct {
				SenderID   int64 `json:"sender_id"`
				ReceiverID int64 `json:"receiver_id"`
			}
			if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
				http.Error(w, "invalid body", http.StatusBadRequest)
				return
			}
			if body.SenderID == 0 || body.ReceiverID == 0 {
				http.Error(w, "sender_id and receiver_id are required", http.StatusBadRequest)
				return
			}

			if err := repo.EnsureUser(r.Context(), body.SenderID, "User "+strconv.FormatInt(body.SenderID, 10)); err != nil {
				http.Error(w, "failed to ensure sender", http.StatusInternalServerError)
				return
			}
			if err := repo.EnsureUser(r.Context(), body.ReceiverID, "User "+strconv.FormatInt(body.ReceiverID, 10)); err != nil {
				http.Error(w, "failed to ensure receiver", http.StatusInternalServerError)
				return
			}

			friend, err := repo.CreateFriendRequest(r.Context(), body.SenderID, body.ReceiverID)
			if err != nil {
				http.Error(w, "failed to create friend request", http.StatusInternalServerError)
				return
			}

			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusCreated)
			_ = json.NewEncoder(w).Encode(friend)

		case http.MethodGet:
			userIDStr := r.URL.Query().Get("user_id")
			if userIDStr == "" {
				http.Error(w, "user_id is required", http.StatusBadRequest)
				return
			}
			userID, err := strconv.ParseInt(userIDStr, 10, 64)
			if err != nil || userID <= 0 {
				http.Error(w, "invalid user_id", http.StatusBadRequest)
				return
			}

			items, err := repo.FriendsWithLatestVibe(r.Context(), userID)
			if err != nil {
				http.Error(w, "failed to list friends", http.StatusInternalServerError)
				return
			}

			w.Header().Set("Content-Type", "application/json")
			_ = json.NewEncoder(w).Encode(map[string]any{
				"items": items,
			})
		default:
			w.WriteHeader(http.StatusMethodNotAllowed)
		}
	})

	mux.HandleFunc("/api/friends/accept", func(w http.ResponseWriter, r *http.Request) {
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
		var body struct {
			ID int64 `json:"id"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			http.Error(w, "invalid body", http.StatusBadRequest)
			return
		}
		if body.ID == 0 {
			http.Error(w, "id is required", http.StatusBadRequest)
			return
		}
		if err := repo.UpdateFriendStatus(r.Context(), body.ID, models.FriendStatusAccepted); err != nil {
			http.Error(w, "failed to accept friend", http.StatusInternalServerError)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	})
}

