class DnDDiceRoller {
  constructor() {
    this.diceEl = document.getElementById('dice')
    this.resultEl = document.getElementById('result')
    this.detailsEl = document.getElementById('details')
    this.statusEl = document.getElementById('status')
    this.rollBtn = document.getElementById('roll-btn')
    this.motionBtn = document.getElementById('motion-btn')
    this.resetBtn = document.getElementById('reset-btn')
    this.countInput = document.getElementById('dice-count')
    this.dieButtons = [...document.querySelectorAll('[data-die]')]

    this.defaultSides = 4
    this.defaultCount = 1

    this.selectedSides = this.defaultSides
    this.lastRollAt = 0
    this.cooldownMs = 900
    this.shakeThreshold = 17
    this.turnThreshold = 100
    this.lastOrientation = null
    this.isListening = false

    this.bindEvents()
    this.resetAll(true)
  }

  bindEvents() {
    this.rollBtn?.addEventListener('click', () => this.roll('Handmatig'))
    this.motionBtn?.addEventListener('click', () => this.enableSensors())
    this.resetBtn?.addEventListener('click', () => this.resetAll())

    this.countInput?.addEventListener('change', () => {
      this.countInput.value = String(this.getDiceCount())
      this.updateDetails([], 'Klaar')
    })

    this.dieButtons.forEach(button => {
      button.addEventListener('click', () => {
        const sides = Number(button.dataset.die)
        if (!Number.isFinite(sides)) return
        this.selectedSides = sides
        this.renderActiveDie()
        this.updateDetails([], 'Klaar')
      })
    })
  }

  renderActiveDie() {
    this.dieButtons.forEach(item => {
      const active = Number(item.dataset.die) === this.selectedSides
      item.classList.toggle('active', active)
      item.setAttribute('aria-pressed', active ? 'true' : 'false')
    })
  }

  getDiceCount() {
    const raw = Number(this.countInput?.value)
    if (!Number.isFinite(raw)) return this.defaultCount
    return Math.min(20, Math.max(1, Math.floor(raw)))
  }

  rollDie(sides) {
    return Math.floor(Math.random() * sides) + 1
  }

  roll(reason) {
    const now = Date.now()
    if (now - this.lastRollAt < this.cooldownMs) return
    this.lastRollAt = now

    const count = this.getDiceCount()
    const rolls = Array.from({ length: count }, () => this.rollDie(this.selectedSides))
    const total = rolls.reduce((sum, value) => sum + value, 0)

    this.animateDice()
    this.diceEl.textContent = String(total)
    this.resultEl.textContent = `Resultaat: ${total} (${reason})`
    this.updateDetails(rolls, reason)

    if (navigator.vibrate) navigator.vibrate(80)
  }

  animateDice() {
    this.diceEl?.classList.remove('rolling')
    requestAnimationFrame(() => this.diceEl?.classList.add('rolling'))
    setTimeout(() => this.diceEl?.classList.remove('rolling'), 560)
  }

  updateDetails(rolls, reason) {
    const count = this.getDiceCount()
    const label = `${count}d${this.selectedSides}`

    if (rolls.length === 0) {
      this.detailsEl.textContent = `${label} klaar om te rollen`
      this.resultEl.textContent = 'Resultaat: -'
      this.diceEl.textContent = '-'
      return
    }

    this.detailsEl.textContent = `${label} → [${rolls.join(', ')}] · ${reason}`
  }

  updateStatus(message) {
    this.statusEl.textContent = message
  }

  resetAll(initial = false) {
    this.selectedSides = this.defaultSides
    this.countInput.value = String(this.defaultCount)
    this.lastOrientation = null
    this.lastRollAt = 0
    this.renderActiveDie()
    this.updateDetails([], 'Hersteld')

    if (this.isListening) {
      window.removeEventListener('devicemotion', this.handleMotion)
      window.removeEventListener('deviceorientation', this.handleOrientation)
      this.isListening = false
    }

    this.motionBtn.disabled = false
    this.motionBtn.textContent = 'Activeer sensoren'
    this.updateStatus(initial ? 'Sensoren staan uit.' : 'Alles hersteld naar standaard.')
  }

  handleMotion = event => {
    const acc = event.accelerationIncludingGravity
    if (!acc) return

    const magnitude = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2)
    if (magnitude > this.shakeThreshold) {
      this.roll('Schudden')
    }
  }

  handleOrientation = event => {
    if (event.beta == null) return

    if (this.lastOrientation == null) {
      this.lastOrientation = event.beta
      return
    }

    const delta = Math.abs(event.beta - this.lastOrientation)
    this.lastOrientation = event.beta

    if (delta > this.turnThreshold) {
      this.roll('Handomdraai')
    }
  }

  async enableSensors() {
    if (this.isListening) {
      this.updateStatus('Sensoren zijn al actief.')
      return
    }

    const needsPermission = typeof DeviceMotionEvent !== 'undefined' &&
      typeof DeviceMotionEvent.requestPermission === 'function'

    try {
      if (needsPermission) {
        const motionPermission = await DeviceMotionEvent.requestPermission()
        const orientationPermission =
          typeof DeviceOrientationEvent !== 'undefined' &&
          typeof DeviceOrientationEvent.requestPermission === 'function'
            ? await DeviceOrientationEvent.requestPermission()
            : 'granted'

        if (motionPermission !== 'granted' || orientationPermission !== 'granted') {
          this.updateStatus('Toegang tot sensoren geweigerd.')
          return
        }
      }

      window.addEventListener('devicemotion', this.handleMotion)
      window.addEventListener('deviceorientation', this.handleOrientation)
      this.isListening = true
      this.updateStatus('Sensoren actief: schud of draai je telefoon.')
      this.motionBtn.textContent = 'Sensoren actief'
      this.motionBtn.disabled = true
    } catch {
      this.updateStatus('Kon sensoren niet starten op dit apparaat.')
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new DnDDiceRoller())
} else {
  new DnDDiceRoller()
}
