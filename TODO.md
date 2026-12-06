# Entregas do FinCoach

## PWA e experiência mobile-first
- O app deve ser responsivo, otimizado para iPhone via Safari e instalável como PWA, com meta tags iOS, manifest válido, tema escuro e barra inferior fixa respeitando a área segura.
- Todos os textos e formatos devem estar em português do Brasil, com moeda em reais e datas em DD/MM/AAAA.

## Dashboard mensal
- Exibir seletor de mês/ano, saldo previsto, recebido/em caixa, a receber, total gasto, gráfico de gastos por categoria e termômetro de orçamento com faixas verde, amarela e vermelha.

## Lançamentos
- Permitir cadastrar entrada ou saída com descrição, valor, data, status, categoria e recorrência.
- Recorrência única cria um lançamento; fixa mensal replica para 12 meses; parcelada cria parcelas subsequentes com etiqueta de parcela.
- Listar transações cronologicamente com filtros Todas, Entradas, Saídas e Pendentes, quitação rápida e exclusão.

## Projeção futura
- Mostrar seis meses de receitas previstas, despesas comprometidas e sobra líquida estimada, destacando meses negativos.

## Coach financeiro
- Identificar as duas categorias não essenciais com maior peso e calcular economia mensal/anual em um corte de 20%.
- Comparar necessidades, desejos e poupança/dívidas com uma regra 50-30-20 adaptada.
- Simular meta com nome, valor e prazo, cruzando a sobra futura e sugerindo categoria de corte quando faltar dinheiro.

## Dados e privacidade
- Persistir automaticamente no localStorage, iniciar com dados fictícios realistas quando vazio e oferecer começar do zero.
- Exportar e importar backup JSON, carregar dados de exemplo e limpar tudo.
