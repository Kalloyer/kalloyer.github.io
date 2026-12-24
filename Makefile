# Operação local. Requer GNU make, nvm e o Node da .nvmrc (nada é instalado ou atualizado aqui).
# Todos os comandos Node passam por scripts/with-node.sh (Node da .nvmrc, telemetria do Astro desligada).

NODE   := ./scripts/with-node.sh
DEVCTL := ./scripts/devctl.sh

.DEFAULT_GOAL := help
.PHONY: help setup up down restart status logs check build test test-run validate validate-browsers preview preview-down

help: ## Lista os comandos
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-18s %s\n", $$1, $$2}'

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

test: build ## Gera o build e roda os testes (unitários e de navegador, Chrome do sistema)
	@$(MAKE) --no-print-directory test-run

test-run:
	@$(NODE) npm test; rc=$$?; rm -rf -- /tmp/kalloyer-playwright-results; exit $$rc

# As verificações de segundos vêm antes dos testes, para uma falha simples aparecer logo.
validate: ## Validação consolidada: git diff --check, shell, auditoria npm, check, build e testes
	@echo "== 1/6 git diff --check"; if git rev-parse --git-dir >/dev/null 2>&1; then git diff --check && git diff --cached --check; else echo "fora de um repositório Git: ignorado"; fi
	@echo "== 2/6 shell (bash -n e ShellCheck, se disponível)"; for f in scripts/*.sh; do bash -n "$$f" || exit 1; done; \
		if command -v shellcheck >/dev/null 2>&1; then shellcheck scripts/*.sh || exit 1; else echo "shellcheck ausente: apenas bash -n"; fi
	@echo "== 3/6 npm audit"; $(NODE) npm audit
	@echo "== 4/6 check"; $(NODE) npm run check
	@echo "== 5/6 build"; $(NODE) npm run build
	@echo "== 6/6 testes"; $(MAKE) --no-print-directory test-run
	@if [ -n "$$RESTRICTED_TERMS_FILE" ]; then echo "validate: OK"; else echo "validate: OK (SEM varredura de termos restritos: defina RESTRICTED_TERMS_FILE antes de versionar)"; fi

validate-browsers: build ## Gera o build e roda a suíte em Firefox e WebKit (ao fim de cada subrodada, além do validate)
	@$(NODE) npm run test:browsers; rc=$$?; rm -rf -- /tmp/kalloyer-playwright-browsers; exit $$rc

preview: build ## Gera o build e serve o dist/ em http://127.0.0.1:4177/ (segundo plano)
	@$(DEVCTL) preview up

preview-down: ## Encerra o preview
	@$(DEVCTL) preview down
