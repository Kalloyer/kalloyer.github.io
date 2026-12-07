# Operação local. Requer GNU make, nvm e o Node da .nvmrc (nada é instalado ou atualizado aqui).
# Todos os comandos Node passam por scripts/with-node.sh (Node da .nvmrc, telemetria do Astro desligada).

NODE   := ./scripts/with-node.sh
DEVCTL := ./scripts/devctl.sh

.DEFAULT_GOAL := help
.PHONY: help setup up down restart status logs check build preview preview-down

help: ## Lista os comandos
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-13s %s\n", $$1, $$2}'

setup: ## Instala as dependências exatamente como o package-lock.json (npm ci)
	@$(NODE) npm ci

up: ## Inicia o servidor de desenvolvimento em http://127.0.0.1:5177/ (segundo plano, idempotente)
	@$(DEVCTL) dev up

down: ## Encerra o servidor de desenvolvimento do projeto (verifica a identidade do processo)
	@$(DEVCTL) dev down

restart: ## Reinicia o servidor de desenvolvimento
	@$(DEVCTL) dev down
	@$(DEVCTL) dev up

status: ## Mostra o estado dos servidores de desenvolvimento (5177) e de preview (4177)
	@rc=0; $(DEVCTL) dev status || rc=1; $(DEVCTL) preview status || rc=1; exit $$rc

logs: ## Mostra as últimas linhas do log do desenvolvimento (FOLLOW=1 acompanha; LINES_N=100)
	@FOLLOW=$(FOLLOW) LINES_N=$(LINES_N) $(DEVCTL) dev logs

check: ## Valida o código (astro check) e os tokens
	@$(NODE) npm run check

build: ## Gera o site estático em dist/
	@$(NODE) npm run build

preview: build ## Gera o build e serve o dist/ em http://127.0.0.1:4177/ (segundo plano)
	@$(DEVCTL) preview up

preview-down: ## Encerra o preview
	@$(DEVCTL) preview down
