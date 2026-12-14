.PHONY: help install install-backend install-frontend dev runback runfront build build-frontend migrate

BACKEND_DIR := backend
FRONTEND_DIR := frontend/pawsly
BACKEND_PORT ?= 8000
FRONTEND_PORT ?= 5173

help:
	@printf '%s\n' \
	  'Команды проекта Pawsly:' \
	  '  make install           установить зависимости backend и frontend' \
	  '  make dev               запустить backend и frontend параллельно' \
	  '  make runback           запустить FastAPI на порту $(BACKEND_PORT)' \
	  '  make runfront          запустить Vite на порту $(FRONTEND_PORT)' \
	  '  make build             собрать frontend для production' \
	  '  make migrate           применить миграции базы данных'

install: install-backend install-frontend

install-backend:
	cd $(BACKEND_DIR) && uv sync

install-frontend:
	cd $(FRONTEND_DIR) && npm install

dev:
	$(MAKE) -j2 runback runfront

runback:
	cd $(BACKEND_DIR) && uv run uvicorn src.main:app --reload --host 0.0.0.0 --port $(BACKEND_PORT)

runfront:
	cd $(FRONTEND_DIR) && npm run dev -- --host 0.0.0.0 --port $(FRONTEND_PORT)

build: build-frontend

build-frontend:
	cd $(FRONTEND_DIR) && npm run build

migrate:
	cd $(BACKEND_DIR) && uv run alembic upgrade head
