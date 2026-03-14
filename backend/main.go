package main

import (
	"database/sql"
	"fmt"
	"log"
	"net/http"
	"os"

	_ "github.com/lib/pq"

	appdb "workshop-backend/internal/db"
	"workshop-backend/internal/repository"
	"workshop-backend/internal/routes"
)

func main() {
	db, err := appdb.New()
	if err != nil {
		log.Fatalf("failed to connect to database: %v", err)
	}
	defer func(db *sql.DB) {
		_ = db.Close()
	}(db)

	vibeRepo := repository.NewVibeRepository(db)
	socialRepo := repository.NewSocialRepository(db)

	mux := http.NewServeMux()
	routes.RegisterHealthRoutes(mux)
	routes.RegisterVibeRoutes(mux, vibeRepo)
	routes.RegisterSocialRoutes(mux, socialRepo)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	fmt.Printf("Server running on :%s\n", port)
	if err := http.ListenAndServe(":"+port, mux); err != nil {
		log.Fatalf("server stopped: %v", err)
	}
}