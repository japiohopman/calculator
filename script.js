class CalculatorPro {
  constructor() {
    this.expressionEl = document.querySelector('[data-expression]')
    this.currentEl = document.querySelector('[data-current-operand]')
    this.historyEl = document.getElementById('history-list')
    this.precisionEl = document.getElementById('precision-select')
    this.localeToggleEl = document.getElementById('locale-toggle')
    this.themeToggleEl = document.getElementById('theme-toggle')

    this.expression = ''
    this.currentValue = '0'
    this.memory = 0
    this.history = []
    this.precision = Number(this.precisionEl?.value || 4)
    this.locale = 'nl-NL'

    this.bindEvents()
    this.updateDisplay()
    this.renderHistory()
  }

  bindEvents() {
    document.addEventListener('click', event => {
      const button = event.target.closest('button')
      if (!button) return

      if (button.matches('[data-number]')) this.appendNumber(button.dataset.number)
      else if (button.matches('[data-decimal]')) this.appendDecimal()
      else if (button.matches('[data-operator]')) this.appendOperator(button.dataset.operator)
      else if (button.matches('[data-token]')) this.appendToken(button.dataset.token)
      else if (button.matches('[data-func]')) this.appendFunction(button.dataset.func)
      else if (button.matches('[data-delete]')) this.deleteLast()
      else if (button.matches('[data-all-clear]')) this.clear()
      else if (button.matches('[data-equals]')) this.compute()
      else if (button.matches('[data-percent]')) this.applyPercent()
      else if (button.matches('[data-btw-plus]')) this.applyVatPlus()
      else if (button.matches('[data-btw-minus]')) this.applyVatMinus()
      else if (button.matches('[data-memory]')) this.memoryAction(button.dataset.memory)
      else if (button.matches('#locale-toggle')) {
        this.locale = this.locale === 'nl-NL' ? 'en-US' : 'nl-NL'
        this.localeToggleEl.innerText = `Locale: ${this.locale === 'nl-NL' ? 'NL' : 'EN'}`
        this.updateDisplay()
        this.renderHistory()
      } else if (button.matches('#theme-toggle')) {
        document.body.classList.toggle('light')
        this.themeToggleEl.innerText = document.body.classList.contains('light')
          ? 'Light mode'
          : 'Dark mode'
      }
    })

    this.precisionEl?.addEventListener('change', () => {
      this.precision = Number(this.precisionEl?.value || 4)
      this.updateDisplay()
      this.renderHistory()
    })

    this.historyEl?.addEventListener('click', event => {
      const item = event.target.closest('[data-history-index]')
      if (!item) return
      const historyItem = this.history[Number(item.dataset.historyIndex)]
      if (!historyItem) return
      this.expression = historyItem.expression
      this.currentValue = String(historyItem.result)
      this.updateDisplay()
    })

    document.addEventListener('keydown', event => this.handleKeyboard(event))
  }


  handleKeyboard(event) {
    const key = event.key

    if (/^[0-9]$/.test(key)) {
      this.appendNumber(key)
      return
    }

    if (key === '.' || key === ',') {
      this.appendDecimal()
      return
    }

    if (['+', '-', '*', '/', '^'].includes(key)) {
      this.appendOperator(key)
      return
    }

    if (key === '(' || key === ')') {
      this.appendToken(key)
      return
    }

    if (key === 'Enter' || key === '=') {
      event.preventDefault()
      this.compute()
      return
    }

    if (key === 'Backspace') {
      this.deleteLast()
      return
    }

    if (key === 'Escape') {
      this.clear()
    }
  }

  clear() {
    this.expression = ''
    this.currentValue = '0'
    this.updateDisplay()
  }

  appendNumber(number) {
    if (this.currentValue === '0' || this.currentValue === 'Error') {
      this.currentValue = number
    } else {
      this.currentValue += number
    }
    this.updateDisplay()
  }

  appendDecimal() {
    const separator = this.currentValue.includes('.') ? null : '.'
    if (separator) {
      this.currentValue += '.'
      this.updateDisplay()
    }
  }

  appendOperator(operator) {
    if (this.currentValue === 'Error') return

    if (this.currentValue !== '0') {
      this.expression += this.currentValue
      this.currentValue = '0'
    } else if (this.expression === '') {
      this.expression = '0'
    }

    if (/[+\-*/^]$/.test(this.expression)) {
      this.expression = this.expression.slice(0, -1) + operator
    } else {
      this.expression += operator
    }

    this.updateDisplay()
  }

  appendToken(token) {
    if (this.currentValue === 'Error') return

    if (token === '(') {
      if (this.currentValue !== '0') {
        this.expression += `${this.currentValue}*(`
        this.currentValue = '0'
      } else {
        this.expression += '('
      }
      this.updateDisplay()
      return
    }

    if (token === ')') {
      if (this.currentValue !== '0') {
        this.expression += this.currentValue
        this.currentValue = '0'
      }
      this.expression += ')'
      this.updateDisplay()
    }
  }

  appendFunction(fnName) {
    if (this.currentValue === 'Error') return

    if (this.currentValue !== '0') {
      this.expression += this.currentValue
      this.currentValue = '0'
      this.expression += '*'
    }

    this.expression += `${fnName}(`
    this.updateDisplay()
  }

  deleteLast() {
    if (this.currentValue !== '0') {
      this.currentValue = this.currentValue.slice(0, -1) || '0'
    } else {
      this.expression = this.expression.slice(0, -1)
    }
    this.updateDisplay()
  }

  applyPercent() {
    const value = this.safeNumber(this.currentValue)
    if (value == null) return this.setError('Ongeldige invoer')
    this.currentValue = String(value / 100)
    this.updateDisplay()
  }

  applyVatPlus() {
    const value = this.safeNumber(this.currentValue)
    if (value == null) return this.setError('Ongeldige invoer')
    this.currentValue = String(value * 1.21)
    this.updateDisplay()
  }

  applyVatMinus() {
    const value = this.safeNumber(this.currentValue)
    if (value == null) return this.setError('Ongeldige invoer')
    this.currentValue = String(value / 1.21)
    this.updateDisplay()
  }

  memoryAction(type) {
    const current = this.safeNumber(this.currentValue)

    if (type === 'clear') this.memory = 0
    if (type === 'recall') this.currentValue = String(this.memory)
    if (type === 'add' && current != null) this.memory += current
    if (type === 'subtract' && current != null) this.memory -= current

    this.updateDisplay()
  }

  compute() {
    const expression = this.buildExpression()
    if (!expression) return

    const result = this.evaluateExpression(expression)
    if (result == null || Number.isNaN(result) || !Number.isFinite(result)) {
      this.setError('Kan niet berekenen')
      return
    }

    this.history.unshift({ expression, result })
    this.history = this.history.slice(0, 25)
    this.expression = expression
    this.currentValue = String(result)
    this.updateDisplay()
    this.renderHistory()
  }

  buildExpression() {
    if (this.currentValue !== '0' || this.expression === '') {
      if (this.expression && /[0-9)]$/.test(this.expression)) return `${this.expression}${this.currentValue}`
      return `${this.expression}${this.currentValue}`
    }
    return this.expression
  }

  evaluateExpression(rawExpression) {
    try {
      const tokens = this.tokenize(rawExpression.replace(/,/g, '.'))
      const rpn = this.toRpn(tokens)
      return this.evalRpn(rpn)
    } catch (error) {
      return null
    }
  }

  tokenize(expression) {
    const clean = expression.replace(/π/g, 'pi')
    const regex = /sin|cos|tan|sqrt|log|ln|pi|e|\d*\.?\d+|[()+\-*/^]/g
    const tokens = clean.match(regex) || []
    if (tokens.join('') !== clean.replace(/\s+/g, '')) throw new Error('invalid tokens')
    return tokens
  }

  toRpn(tokens) {
    const output = []
    const operators = []
    const precedence = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 }
    const rightAssociative = { '^': true }
    const functions = new Set(['sin', 'cos', 'tan', 'sqrt', 'log', 'ln'])

    let prev = null

    for (const token of tokens) {
      if (!Number.isNaN(Number(token)) || token === 'pi' || token === 'e') {
        output.push(token)
      } else if (functions.has(token)) {
        operators.push(token)
      } else if (token === '(') {
        operators.push(token)
      } else if (token === ')') {
        while (operators.length && operators[operators.length - 1] !== '(') {
          output.push(operators.pop())
        }
        operators.pop()
        if (operators.length && functions.has(operators[operators.length - 1])) {
          output.push(operators.pop())
        }
      } else if (token in precedence) {
        if (token === '-' && (prev == null || prev === '(' || prev in precedence)) {
          output.push('0')
        }

        while (operators.length) {
          const top = operators[operators.length - 1]
          if (!(top in precedence)) break
          if (
            precedence[top] > precedence[token] ||
            (precedence[top] === precedence[token] && !rightAssociative[token])
          ) {
            output.push(operators.pop())
          } else {
            break
          }
        }
        operators.push(token)
      }
      prev = token
    }

    while (operators.length) {
      const op = operators.pop()
      if (op !== '(') output.push(op)
    }

    return output
  }

  evalRpn(rpn) {
    const stack = []

    for (const token of rpn) {
      if (!Number.isNaN(Number(token))) {
        stack.push(Number(token))
        continue
      }

      if (token === 'pi') {
        stack.push(Math.PI)
        continue
      }

      if (token === 'e') {
        stack.push(Math.E)
        continue
      }

      if (['+', '-', '*', '/', '^'].includes(token)) {
        const b = stack.pop()
        const a = stack.pop()
        if (a == null || b == null) throw new Error('bad expression')
        if (token === '/' && b === 0) throw new Error('divide by zero')
        const value =
          token === '+' ? a + b :
          token === '-' ? a - b :
          token === '*' ? a * b :
          token === '/' ? a / b :
          Math.pow(a, b)
        stack.push(value)
        continue
      }

      const a = stack.pop()
      if (a == null) throw new Error('bad fn')
      if (token === 'sin') stack.push(Math.sin(a))
      if (token === 'cos') stack.push(Math.cos(a))
      if (token === 'tan') stack.push(Math.tan(a))
      if (token === 'sqrt') {
        if (a < 0) throw new Error('sqrt negative')
        stack.push(Math.sqrt(a))
      }
      if (token === 'log') {
        if (a <= 0) throw new Error('log invalid')
        stack.push(Math.log10(a))
      }
      if (token === 'ln') {
        if (a <= 0) throw new Error('ln invalid')
        stack.push(Math.log(a))
      }
    }

    if (stack.length !== 1) throw new Error('invalid result')
    return stack[0]
  }

  safeNumber(value) {
    const parsed = Number(String(value).replace(',', '.'))
    return Number.isFinite(parsed) ? parsed : null
  }

  setError(message) {
    this.currentValue = message
    this.updateDisplay()
  }

  formatNumber(value) {
    if (typeof value === 'string' && Number.isNaN(Number(value))) return value

    const number = Number(value)
    if (!Number.isFinite(number)) return 'Error'

    return number.toLocaleString(this.locale, {
      maximumFractionDigits: this.precision
    })
  }

  updateDisplay() {
    const displayExpr = this.expression
      .replace(/\*/g, '×')
      .replace(/\//g, '÷')
      .replace(/\./g, this.locale === 'nl-NL' ? ',' : '.')

    this.expressionEl.innerText = displayExpr
    this.currentEl.innerText = this.formatNumber(this.currentValue)
  }

  renderHistory() {
    this.historyEl.innerHTML = ''

    if (this.history.length === 0) {
      this.historyEl.innerHTML = '<li><small>Nog geen berekeningen</small></li>'
      return
    }

    this.history.forEach((item, index) => {
      const li = document.createElement('li')
      li.className = 'history-item'
      li.dataset.historyIndex = String(index)
      li.innerHTML = `<small>${item.expression.replace(/\*/g, '×').replace(/\//g, '÷')}</small><strong>${this.formatNumber(item.result)}</strong>`
      this.historyEl.appendChild(li)
    })
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new CalculatorPro())
} else {
  new CalculatorPro()
}
