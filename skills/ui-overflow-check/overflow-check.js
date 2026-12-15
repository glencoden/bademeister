() => {
    const TOLERANCE = 1
    const LIMIT = 40
    const CONTROLS =
        'button, a, label, summary, [role="button"], [role="tab"], [role="menuitem"], [role="option"]'

    // A phone zooms out to fit content that overflows, which widens
    // `innerWidth`. The layout viewport stays the device's width.
    const viewportWidth = document.documentElement.clientWidth

    const findings = []
    const seen = new Set()
    const style = (el) => getComputedStyle(el)

    function isVisible(el) {
        const rect = el.getBoundingClientRect()
        if (rect.width < 2 || rect.height < 2) return false
        const s = style(el)
        if (s.visibility !== 'visible' || s.display === 'none') return false
        if (s.clip === 'rect(0px, 0px, 0px, 0px)' || s.clipPath === 'inset(50%)') return false
        return true
    }

    function describe(el) {
        for (let node = el; node && node !== document.body; node = node.parentElement) {
            const id = node.getAttribute('data-testid') || node.id
            if (id) {
                const own = node === el ? '' : ` ${el.tagName.toLowerCase()}`
                return `${node.tagName.toLowerCase()}[${id}]${own}`
            }
        }
        const cls = (el.getAttribute('class') ?? '').split(/\s+/).filter(Boolean).slice(0, 3).join('.')
        return el.tagName.toLowerCase() + (cls ? `.${cls}` : '')
    }

    const snippet = (text) => text.replace(/\s+/g, ' ').trim().slice(0, 50)

    function add(kind, el, byPx, text) {
        const key = `${kind}|${describe(el)}|${snippet(text)}`
        if (seen.has(key)) return
        seen.add(key)
        findings.push({ kind, element: describe(el), text: snippet(text), byPx: Math.round(byPx) })
    }

    const isInline = (el) => {
        const display = style(el).display
        return display === 'inline' || display === 'contents'
    }

    /** The nearest box that lays the element's text out in lines. */
    function lineBox(el) {
        let node = el
        while (node.parentElement && isInline(node)) node = node.parentElement
        return node
    }

    /** True where an ancestor scrolls sideways on purpose. */
    function insideSidewaysScroller(el) {
        for (let node = el; node && node !== document.body; node = node.parentElement) {
            const x = style(node).overflowX
            if ((x === 'auto' || x === 'scroll') && node.scrollWidth > node.clientWidth) return true
        }
        return false
    }

    /**
     * The box the text has to fit: its line box where that hides what
     * leaves it, else the control around it, else the line box.
     */
    function fittingBox(el) {
        const lines = lineBox(el)
        const control = el.closest(CONTROLS)
        if (!control) return lines
        for (let node = lines; node !== control; node = node.parentElement) {
            if (style(node).overflowX !== 'visible') return node
        }
        return control
    }

    function ownTextRects(el) {
        const rects = []
        for (const node of el.childNodes) {
            if (node.nodeType !== Node.TEXT_NODE || node.textContent.trim() === '') continue
            const range = document.createRange()
            range.selectNodeContents(node)
            for (const r of range.getClientRects()) {
                if (r.width > 0 && r.height > 0) rects.push(r)
            }
        }
        return rects
    }

    /**
     * The horizontal span of a rect that is left visible by the ancestors
     * that hide what leaves them, or null where nothing is left.
     */
    function visibleSpan(rect, el) {
        let left = rect.left
        let right = rect.right
        for (let node = el; node && node !== document.documentElement; node = node.parentElement) {
            if (style(node).overflowX === 'visible') continue
            const clip = node.getBoundingClientRect()
            left = Math.max(left, clip.left)
            right = Math.min(right, clip.right)
        }
        return right - left > 0.5 ? { left, right } : null
    }

    /** A control inside a dialog: its label is all the user has to decide by. */
    const decides = (el) => el.closest(CONTROLS)?.closest('[role="dialog"], [role="alertdialog"], dialog') != null

    const truncates = (s) =>
        s.textOverflow === 'ellipsis' || (s.webkitLineClamp && s.webkitLineClamp !== 'none')

    const pageOverflow = document.documentElement.scrollWidth - viewportWidth
    if (pageOverflow > TOLERANCE) {
        add('page scrolls sideways', document.documentElement, pageOverflow, '')

        // Name what causes it: the innermost boxes that reach past the viewport.
        const reaches = (el) =>
            isVisible(el) &&
            style(el).position !== 'fixed' &&
            el.getBoundingClientRect().right - viewportWidth > TOLERANCE
        let named = 0
        for (const el of document.body.querySelectorAll('*')) {
            if (named >= 3) break
            if (!reaches(el) || insideSidewaysScroller(el)) continue
            if ([...el.children].some(reaches)) continue
            const by = el.getBoundingClientRect().right - viewportWidth
            add('box reaches past the viewport', el, by, el.innerText ?? '')
            named++
        }
    }

    for (const el of document.body.querySelectorAll('*')) {
        if (findings.length >= LIMIT) break
        if (!isVisible(el)) continue

        const rects = ownTextRects(el)
        if (rects.length === 0) continue

        const box = fittingBox(el)
        const s = style(box)
        const boxRect = box.getBoundingClientRect()
        const text = box.innerText ?? box.textContent ?? ''
        const scrollsX = s.overflowX === 'auto' || s.overflowX === 'scroll'
        const scrollsY = s.overflowY === 'auto' || s.overflowY === 'scroll'
        const lineHeight = parseFloat(s.lineHeight)

        let sideways = 0
        let upright = 0
        for (const r of rects) {
            sideways = Math.max(sideways, r.right - boxRect.right, boxRect.left - r.left)
            // A line box shorter than its glyphs (a tight line height) lets
            // them stand out above and below without anything being wrong.
            const overhang = Number.isFinite(lineHeight) ? Math.max(0, (r.height - lineHeight) / 2) : 0
            upright = Math.max(upright, r.bottom - boxRect.bottom - overhang, boxRect.top - r.top - overhang)
        }

        const past = Math.max(scrollsX ? 0 : sideways, scrollsY ? 0 : upright)
        if (past > TOLERANCE) {
            const hides = (sideways > TOLERANCE && s.overflowX !== 'visible') || (upright > TOLERANCE && s.overflowY !== 'visible')
            // An ellipsis or a line clamp is how a box keeps text from
            // overflowing, so it counts only on a control in a dialog.
            if (hides && truncates(s)) {
                if (decides(el)) add('label truncated in a dialog', box, past, text)
            } else {
                add(hides ? 'text cut off by its box' : 'text spills out of its box', box, past, text)
            }
        } else if (!scrollsX && s.overflowX !== 'visible' && box.scrollWidth - box.clientWidth > TOLERANCE) {
            // Hidden content the text rects do not reach, such as an ellipsis.
            const hidden = box.scrollWidth - box.clientWidth
            if (!truncates(s)) add('text cut off by its box', box, hidden, text)
            else if (decides(el)) add('label truncated in a dialog', box, hidden, text)
        }

        // Cut by an ancestor that hides what leaves it.
        for (let node = box.parentElement; node && node !== document.body; node = node.parentElement) {
            const x = style(node).overflowX
            if (x === 'visible') continue
            if (x === 'auto' || x === 'scroll') break
            const clip = node.getBoundingClientRect()
            const cut = Math.max(...rects.map((r) => Math.max(r.right - clip.right, clip.left - r.left)))
            if (cut > TOLERANCE) add('text cut off by an ancestor', box, cut, text)
            break
        }

        // Reaching past the viewport outside a deliberate scroller.
        if (s.position !== 'fixed' && !insideSidewaysScroller(box)) {
            const out = Math.max(
                ...rects.map((r) => {
                    const span = visibleSpan(r, el)
                    return span ? Math.max(span.right - viewportWidth, -span.left) : 0
                })
            )
            if (out > TOLERANCE) add('reaches past the viewport', box, out, text)
        }
    }

    return {
        url: location.pathname,
        lang: document.documentElement.lang,
        viewportWidth,
        // How much text the page held when this ran: near nothing means it
        // ran on a skeleton, before the content arrived.
        textLength: (document.body.innerText ?? '').length,
        count: findings.length,
        capped: findings.length >= LIMIT,
        findings,
    }
}
