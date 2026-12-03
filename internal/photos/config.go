package photos

import (
	"encoding/json"
	"fmt"
)

type Album struct {

	URL string `json:"url"`
	Caption string `json:"caption"`

}

type Pick struct {

	Album string `json:"album"`
	Index int `json:"index"`

	ID string `json:"id,omitempty"`

}

type Config struct {

	Albums map[string]Album `json:"albums"`

	Hero []Pick `json:"hero"`
	Strip []Pick `json:"strip"`
	Projects map[string]Pick `json:"projects"`

}

func ParseConfig(data []byte) (Config, error) {

	var cfg Config

	if err := json.Unmarshal(data, &cfg); err != nil {

		return cfg, fmt.Errorf("parse photo config: %w", err)

	}

	picks := append(append([]Pick{}, cfg.Hero...), cfg.Strip...)

	for _, pick := range cfg.Projects {

		picks = append(picks, pick)

	}

	for _, pick := range picks {

		if _, ok := cfg.Albums[pick.Album]; !ok {

			return cfg, fmt.Errorf("photo config: unknown album %q", pick.Album)

		}

	}

	return cfg, nil

}
