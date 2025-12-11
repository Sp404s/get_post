function generateRandomColor() {
  const colors = [
    "#FF6B6B",
    "#4ECDC4",
    "#45B7D1",
    "#96CEB4",
    "#FFEAA7",
    "#DFE6E9",
    "#FF7675",
    "#A29BFE",
    "#6C5CE7",
    "#74B9FF",
    "#81ECEC",
    "#55EFC4",
    "#FD79A8",
    "#FDCB6E",
    "#6C7A89",
    "#E17055",
    "#00B894",
    "#0984E3",
    "#2D3436",
    "#F39C12",
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}

const lockedColors = new Set()

function generatePalette() {
  const paletteDisplay = document.getElementById("paletteDisplay")
  const colorBoxes = paletteDisplay.querySelectorAll(".color-box")

  colorBoxes.forEach((box, index) => {
    if (!lockedColors.has(index)) {
      const newColor = generateRandomColor()
      box.style.backgroundColor = newColor
      box.dataset.color = newColor
      const hexSpan = box.querySelector(".hex")
      hexSpan.textContent = newColor
    }
  })
}

function toggleLock(index) {
  const lockBtn = document.querySelectorAll(".lock-btn")[index]
  if (lockedColors.has(index)) {
    lockedColors.delete(index)
    lockBtn.textContent = "🔓"
  } else {
    lockedColors.add(index)
    lockBtn.textContent = "🔒"
  }
}

function savePalette() {
  const colorBoxes = document.querySelectorAll("#paletteDisplay .color-box")
  const colors = Array.from(colorBoxes).map((box) => box.dataset.color)
  const palettes = JSON.parse(localStorage.getItem("palettes")) || []
  const palette = {
    id: Date.now(),
    colors: colors,
    created: new Date().toLocaleString("ru-RU"),
  }
  palettes.push(palette)
  localStorage.setItem("palettes", JSON.stringify(palettes))
  alert("Палитра успешно сохранена!")
  loadPalettes()
}

function exportPalette() {
  const colorBoxes = document.querySelectorAll("#paletteDisplay .color-box")
  const colors = Array.from(colorBoxes).map((box) => box.dataset.color)
  const data = {
    palette: colors,
    created: new Date().toISOString(),
  }
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = "palette.json"
  link.click()
}

function loadPalettes() {
  const palettesGrid = document.getElementById("palettesGrid")
  const paletteCount = document.getElementById("paletteCount")
  const palettes = JSON.parse(localStorage.getItem("palettes")) || []

  if (palettes.length === 0) {
    palettesGrid.innerHTML = `
            <div class="empty-state">
                <h3>Палитр еще нет</h3>
                <p>Создайте первую палитру на <a href="index.html">странице генератора</a></p>
            </div>
        `
    if (paletteCount) paletteCount.textContent = "0 палитр сохранено"
    return
  }

  palettesGrid.innerHTML = palettes
    .map(
      (palette) => `
        <div class="palette-card">
            <div class="palette-card-preview">
                ${palette.colors.map((color) => `<div class="palette-color" style="background-color: ${color}"></div>`).join("")}
            </div>
            <div class="palette-card-info">
                <div class="palette-colors-list">
                    ${palette.colors
                      .map(
                        (color) => `
                        <div class="palette-color-item" onclick="copyToClipboard('${color}')">
                            <div class="palette-color-swatch" style="background-color: ${color}"></div>
                            <span>${color}</span>
                        </div>
                    `,
                      )
                      .join("")}
                </div>
                <div class="palette-actions">
                    <button class="palette-btn" onclick="deletePalette(${palette.id})">Удалить</button>
                    <button class="palette-btn" onclick="usePalette([${palette.colors.map((c) => `'${c}'`).join(", ")}])">Использовать</button>
                </div>
            </div>
        </div>
    `,
    )
    .join("")

  if (paletteCount) {
    const count = palettes.length
    const text = count === 1 ? "палитра сохранена" : count < 5 ? "палитры сохранено" : "палитр сохранено"
    paletteCount.textContent = `${count} ${text}`
  }
}

function copyToClipboard(color) {
  navigator.clipboard.writeText(color).then(() => {
    alert("Скопировано: " + color)
  })
}

function deletePalette(id) {
  if (confirm("Вы уверены, что хотите удалить эту палитру?")) {
    let palettes = JSON.parse(localStorage.getItem("palettes")) || []
    palettes = palettes.filter((p) => p.id !== id)
    localStorage.setItem("palettes", JSON.stringify(palettes))
    loadPalettes()
  }
}

function usePalette(colors) {
  const paletteDisplay = document.getElementById("paletteDisplay")
  if (paletteDisplay) {
    const colorBoxes = paletteDisplay.querySelectorAll(".color-box")
    colorBoxes.forEach((box, index) => {
      if (colors[index]) {
        box.style.backgroundColor = colors[index]
        box.dataset.color = colors[index]
        box.querySelector(".hex").textContent = colors[index]
      }
    })
    window.location.href = "index.html#generator"
  }
}

function scrollToGenerator() {
  const generator = document.getElementById("generator")
  if (generator) {
    generator.scrollIntoView({ behavior: "smooth" })
  }
}

// Color harmony functions
function rgbToHsb(r, g, b) {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h,
    s,
    br = max
  const d = max - min
  s = max === 0 ? 0 : d / max

  if (max === min) {
    h = 0
  } else {
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0)
        break
      case g:
        h = (b - r) / d + 2
        break
      case b:
        h = (r - g) / d + 4
        break
    }
    h /= 6
  }

  return [h * 360, s * 100, br * 100]
}

function hsbToRgb(h, s, b) {
  h = (h % 360) / 360
  s = s / 100
  b = b / 100
  let r, g, bl

  if (s === 0) {
    r = g = bl = b
  } else {
    const i = Math.floor(h * 6)
    const f = h * 6 - i
    const p = b * (1 - s)
    const q = b * (1 - f * s)
    const t = b * (1 - (1 - f) * s)

    switch (i % 6) {
      case 0:
        r = b
        g = t
        bl = p
        break
      case 1:
        r = q
        g = b
        bl = p
        break
      case 2:
        r = p
        g = b
        bl = t
        break
      case 3:
        r = p
        g = q
        bl = b
        break
      case 4:
        r = t
        g = p
        bl = b
        break
      case 5:
        r = b
        g = p
        bl = q
        break
    }
  }

  return [Math.round(r * 255), Math.round(g * 255), Math.round(bl * 255)]
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? [Number.parseInt(result[1], 16), Number.parseInt(result[2], 16), Number.parseInt(result[3], 16)]
    : [0, 0, 0]
}

function rgbToHex(r, g, b) {
  return (
    "#" +
    [r, g, b]
      .map((x) => {
        const hex = x.toString(16)
        return hex.length === 1 ? "0" + hex : hex
      })
      .join("")
      .toUpperCase()
  )
}

let currentHarmonyColors = []

function generateHarmony(mode) {
  const currentColor = document.querySelector("#paletteDisplay .color-box").dataset.color
  const [r, g, b] = hexToRgb(currentColor)
  const [h, s, br] = rgbToHsb(r, g, b)
  let angles = []

  switch (mode) {
    case "complementary":
      angles = [0, 180]
      break
    case "analogous":
      angles = [0, -30, 30]
      break
    case "triadic":
      angles = [0, 120, 240]
      break
    case "tetradic":
      angles = [0, 90, 180, 270]
      break
    case "monochromatic":
      angles = [0, 0, 0, 0, 0]
      break
  }

  currentHarmonyColors = []
  angles.forEach((angle, index) => {
    const newH = h + angle
    let newS = s
    let newB = br

    if (mode === "monochromatic") {
      newB = br * (1 - index * 0.15)
      newS = s * (1 - index * 0.1)
    }

    const [nr, ng, nb] = hsbToRgb(newH, newS, newB)
    const hex = rgbToHex(nr, ng, nb)
    currentHarmonyColors.push(hex)
  })

  displayHarmonyPreview()
  updateHarmonyButtons(mode)
}

function displayHarmonyPreview() {
  const preview = document.getElementById("harmonyPreview")
  preview.innerHTML = currentHarmonyColors
    .map(
      (color) =>
        `<div class="harmony-color" style="background-color: ${color}" onclick="copyToClipboard('${color}')">${color}</div>`,
    )
    .join("")
}

function updateHarmonyButtons(activeMode) {
  document.querySelectorAll(".harmony-btn").forEach((btn) => {
    btn.classList.remove("active")
  })
  event.target.classList.add("active")
}

function applyHarmonyToPalette() {
  if (currentHarmonyColors.length === 0) {
    alert("Сначала создайте гармоничную палитру!")
    return
  }

  const paletteDisplay = document.getElementById("paletteDisplay")
  const colorBoxes = paletteDisplay.querySelectorAll(".color-box")

  currentHarmonyColors.forEach((color, index) => {
    if (colorBoxes[index]) {
      colorBoxes[index].style.backgroundColor = color
      colorBoxes[index].dataset.color = color
      colorBoxes[index].querySelector(".hex").textContent = color
    }
  })

  lockedColors.clear()
  document.querySelectorAll(".lock-btn").forEach((btn) => {
    btn.textContent = "🔓"
  })
}

function saveHarmonyPalette() {
  if (currentHarmonyColors.length === 0) {
    alert("Сначала создайте гармоничную палитру!")
    return
  }

  const palettes = JSON.parse(localStorage.getItem("palettes")) || []
  const palette = {
    id: Date.now(),
    colors: currentHarmonyColors,
    created: new Date().toLocaleString("ru-RU"),
  }
  palettes.push(palette)
  localStorage.setItem("palettes", JSON.stringify(palettes))
  alert("Гармоничная палитра успешно сохранена!")
  loadPalettes()
}

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("palettesGrid")) {
    loadPalettes()
  }
  generateHarmony("complementary")
})
