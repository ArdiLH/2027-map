import { MouseEvent, useEffect, useRef, useState } from 'react'

// Dibuat dari src/assets/leo/Leo/siap.svg, dipecah per bagian agar bisa digerakkan
type Move = '' | 'lambai' | 'lompat' | 'kaget'
const ORDER: Move[] = ['lambai', 'lompat', 'kaget']
const DURATION = { '': 0, lambai: 1800, lompat: 1300, kaget: 1400 }

export default function Leo({ className = '' }: { className?: string }) {
  const [move, setMove] = useState<Move>('lambai')
  const [taps, setTaps] = useState(0)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // setelah gerakan selesai kembali santai; kalau didiamkan, Leo melambai lagi
    const t = setTimeout(() => setMove(move ? '' : 'lambai'), move ? DURATION[move] : 5000)
    return () => clearTimeout(t)
  }, [move, taps])

  // mata dan kepala mengikuti kursor atau sentuhan
  useEffect(() => {
    const look = (e: PointerEvent) => {
      const el = root.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const clamp = (v: number) => Math.max(-1, Math.min(1, v))
      el.style.setProperty('--lx', String(clamp((e.clientX - r.left - r.width / 2) / 300)))
      el.style.setProperty('--ly', String(clamp((e.clientY - r.top - r.height / 3) / 300)))
    }
    addEventListener('pointermove', look)
    addEventListener('pointerdown', look)
    return () => { removeEventListener('pointermove', look); removeEventListener('pointerdown', look) }
  }, [])

  const tap = (e: MouseEvent) => {
    e.stopPropagation()
    setMove(ORDER[taps % ORDER.length])
    setTaps(taps + 1)
  }

  return <div ref={root} className={`leo-root ${className}`}>
    <button type="button" className="leo-btn" onClick={tap} aria-label="Leo, maskot singa. Tekan untuk melihat gerakannya.">
      <svg viewBox="0 0 226 240" fill="none" className={`leo ${move}`} aria-hidden="true">
        <ellipse className="leo-shadow" cx="110" cy="232" rx="58" ry="6" fill="#60341F" opacity=".14" />
        <g className="leo-all">
          <g className="leo-tail">
<path d="M137 190C148 200 161 205 170 197C177 191 176 182 183 177L188 181C181 188 183 198 174 205C163 215 146 211 135 203L137 190Z" fill="#F5AD51" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" stroke="#60341F"/>
<path d="M181 185C175 179 178 168 186 164V168C191.333 166 195.333 162.333 198 157C204 164 203 174 199 178L202 177C200 186 190 191 181 185Z" fill="#DB852D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" stroke="#60341F"/>
<path d="M181 178C181 174 182.667 171 186 169V172C191.333 170 195.333 167.333 198 164C198 173 186 174 181 178Z" fill="#FFB958"/>
          </g>
          <g className="leo-arm-l">
<path d="M74 143C65 146 55 160 51 175C48 184 51 192 57 193C61 195 64 192 65 189C70 190 72 186 72 182L83 158L74 143Z" fill="#F5AE56" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" stroke="#60341F"/>
<path d="M52 183C54 188.333 57 190 61 188C64.3333 188 66.6667 185 68 179L72 170L70 182C70 186.667 68 188.333 64 187C60 194.333 56 194.667 52 188V183Z" fill="#DF9448"/>
<path d="M60 184C59.3333 187.333 60.6667 189.333 64 190" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" stroke="#794627"/>
          </g>
          <g className="leo-arm-r leo-back">
<path d="M145 143C156 148 165 163 169 177C172 187 168 193 162 194C158.667 194.667 156.333 193.333 155 190C151 191 148 187 148 183L137 158L145 143Z" fill="#F5AE56" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" stroke="#60341F"/>
<path d="M168 182C166.667 187.333 164 189.667 160 189C156.667 189 154 186.333 152 181L148 172L150 183C150.667 187.667 152.667 189.333 156 188C160.667 194.667 164.667 194.333 168 187V182Z" fill="#DF9448"/>
<path d="M160 185C160.667 187.667 159.333 189.667 156 191" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" stroke="#794627"/>
          </g>
          <g className="leo-body">
<path d="M82 140C74 151 68 166 69 184C69 197 73 207 76 216C69 219 69 227 75 229C81 232 97 232 101 228C104 225 102 214 105 206C108.333 206.667 112 206.667 116 206C119 215 116 225 121 229C127 232 143 232 148 228C153 224 150 218 144 215C148 202 152 189 150 176C148 162 143 149 137 141L82 140Z" fill="#F6AF57" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" stroke="#60341F"/>
<path d="M93 203C103.667 206.333 115 206 127 202C123 205.333 121 209.333 121 214L122 224C124.667 228.667 133.333 229 148 225C146.667 229 139.333 230.333 126 229C121.333 229 119 227 119 223L117 205C112.333 206.333 107.667 206.333 103 205L101 224C101 228.667 94.6667 230.333 82 229C92 228.333 97 226.333 97 223L98 214C98.6667 210 97 206.333 93 203Z" fill="#DF9346"/>
<path d="M92 149C86 160 80 180 88 191C96 202 121 203 131 192C139 182 134 162 127 150L92 149Z" fill="#FFE8B3"/>
<path d="M76 216C78.6667 214.667 81.6667 214.667 85 216M144 215C140.667 214.333 137.667 214.667 135 216M78 223C76.6667 225 76.6667 227 78 229M86 224C84.6667 226 84.6667 228 86 230M135 224C136.333 226 136.333 228 135 230M143 223C145 225 145 227 143 229" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" stroke="#87502C"/>
          </g>
          <g className="leo-head">
<path d="M48 42C52.6667 27.3333 64 20 82 20C76 12.6667 76 9.00001 82 9.00001C92 7.00001 101.333 10 110 18C118.667 9.33335 128 6.33335 138 9.00001C142 10.3333 141.333 13.6667 136 19C152.667 18.3333 164.667 25.3333 172 40C185 46 192 56 194 66C194.667 69.3333 192.333 70.3333 187 69C195 79 200 92 197 101C196.333 103.667 194 103.333 190 100C194 116 191 129 185 134C183 135.333 181.333 134 180 130C174.667 142 167.333 148.667 158 150V144C150 151.333 141 155.667 131 157V151C125.667 156.333 118.667 160.667 110 164C102 161.333 94.6667 157.333 88 152V157C78 155.667 69.3333 151.333 62 144V150C52.6667 148.667 45.3333 142.333 40 131C38 135.667 35.6667 136.333 33 133C27.6667 125.667 26.3333 115 29 101C24.3333 105 22 104.667 22 100C20.6667 89.3334 24 79 32 69C26.6667 71 24.3333 70 25 66C27.6667 56 35.3333 48 48 42Z" fill="#DC892F" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" stroke="#60341F"/>
<path d="M24 99C26 97 29 94.3333 33 91C31 103 32.3333 112.333 37 119L40 113C43.3333 125.667 49.6667 133.667 59 137L58 131C66 140.333 75.3333 146.333 86 149L85 143C93.6667 150.333 102 155 110 157C118 153.667 126 149 134 143V149C144.667 145.667 153.667 139.667 161 131L160 138C168.667 134.667 175.333 127 180 115L182 120C187.333 113.333 188.667 103.667 186 91L196 99C196 101.667 193.667 101 189 97C191.667 111.667 190.333 123 185 131C183 133 181.333 131.333 180 126C174.667 138.667 168 146 160 148V141C150 149 141 153.667 133 155V148C125.667 154.667 118 159.333 110 162C100.667 158.667 92.6667 154.333 86 149V155C76.6667 153 68 148.333 60 141V148C52 146 45.3333 139 40 127C38 132.333 36 133.667 34 131C28.6667 122.333 27.6667 111 31 97C27 101 24.6667 101.667 24 99Z" fill="#BC6828"/>
<path d="M83 11C93 9.66668 102 13 110 21C118.667 13 127.667 9.66668 137 11C127.667 12.3333 118.667 17.3333 110 26C101.333 19.3333 93.3333 16 86 16L83 11Z" fill="#F5AA4C"/>
            <g className="leo-ear-l">
<path d="M48 55C35 51 33 35 42 26C52 16 65 21 71 33C61.6667 37 54 44.3333 48 55Z" fill="#F8B65F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" stroke="#60341F"/>
<path d="M49 47C44 43 44 35 49 32C54.3333 28.6667 58.6667 30 62 36C57.3333 38.6667 53 42.3333 49 47Z" fill="#E69755" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="#824B2B"/>
            </g>
            <g className="leo-ear-r">
<path d="M172 55C185 51 187 35 178 26C168 16 155 21 149 33C158.333 37 166 44.3333 172 55Z" fill="#F8B65F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" stroke="#60341F"/>
<path d="M171 47C176 43 176 35 171 32C165.667 28.6667 161.333 30 158 36C162.667 38.6667 167 42.3333 171 47Z" fill="#E69755" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="#824B2B"/>
            </g>
<path d="M63 40C84 35 136 35 157 40C164.333 41.3333 168.667 46 170 54C174 73 174 105 170 124C169.333 131.333 165.333 135.667 158 137C134 142 86 142 62 137C54.6667 135.667 50.3333 131.333 49 124C45 104 45 73 49 54C50.3333 46.6667 55 42 63 40Z" fill="#FFE6AD" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" stroke="#60341F"/>
<path d="M50 77C49.3333 57.6666 53 46.6666 61 44C82 38 135 38 156 42C160.667 43.3333 163.667 45.6666 165 49C143 42 87 41 66 47C58.6667 48.3333 54.6667 53.6666 54 63C53.3333 72.3333 52 77 50 77Z" fill="#FFF5D7"/>
<path d="M51 118C52.3333 127.333 57 132.333 65 133C89 137 133 138 157 133C164.333 131.667 168.667 125 170 113C170.667 125.667 167.333 133 160 135C135 141 85 140 63 135C56.3333 134.333 52.3333 131 51 125V118Z" fill="#E7C18A"/>
<path d="M71 53C90 49 130 49 149 53C154.333 53.6667 157.333 57 158 63C161 79 161 100 158 114C157.333 118.667 154.333 121.667 149 123C130 127 90 127 71 123C65.6667 122.333 62.6667 119.333 62 114C59 100 59 78 62 63C62.6667 57.6667 65.6667 54.3333 71 53Z" fill="#FFEDC5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" stroke="#754629"/>
<path d="M62 86C61.3333 67.3333 64 57 70 55C90 50 133 51 149 54C153 54.6667 155.333 57 156 61C138 54 92 54 74 59C68 59.6667 64 68.6667 62 86Z" fill="#F2D8A4"/>
<path d="M67 71C67.6667 64.3333 71 60.6667 77 60C81.6667 59.3333 83 60 81 62C75.6667 63.3333 72.3333 66 71 70C69 74 67.6667 74.3333 67 71Z" fill="#FFFAF0"/>
<path d="M149 128.4L155 127.6C156.333 127.467 157.067 128.267 157.2 130C157.333 131.133 156.767 131.8 155.5 132L149.7 132.8C148.3 132.933 147.533 132.333 147.4 131C147.133 129.667 147.667 128.8 149 128.4Z" fill="#FFEEC6" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" stroke="#AB7C49"/>
<path d="M143.4 133.2C144.173 133.2 144.8 132.573 144.8 131.8C144.8 131.027 144.173 130.4 143.4 130.4C142.627 130.4 142 131.027 142 131.8C142 132.573 142.627 133.2 143.4 133.2Z" fill="#B7854C"/>
            <g className="leo-face">
<path d="M78 70C80.6667 66.6667 84 66 88 68M132 68C136 66 139.333 66.6667 142 70" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" stroke="#684027"/>
<path d="M76.5 106.1C80.4764 106.1 83.7 104.264 83.7 102C83.7 99.7357 80.4764 97.9 76.5 97.9C72.5235 97.9 69.3 99.7357 69.3 102C69.3 104.264 72.5235 106.1 76.5 106.1Z" fill="#F7BA8E"/>
<path d="M143.5 106.1C147.476 106.1 150.7 104.264 150.7 102C150.7 99.7357 147.476 97.9 143.5 97.9C139.524 97.9 136.3 99.7357 136.3 102C136.3 104.264 139.524 106.1 143.5 106.1Z" fill="#F7BA8E"/>
<path d="M110 96C99 91 89 97 89 106C89 116 100 121 110 121C122 121 131 115 131 106C131 97 121 91 110 96Z" fill="#FFF5D9"/>
              <g className="leo-look"><g className="leo-eyes">
<path d="M86 97.2C91.0258 97.2 95.1 92.1856 95.1 86C95.1 79.8144 91.0258 74.8 86 74.8C80.9742 74.8 76.9 79.8144 76.9 86C76.9 92.1856 80.9742 97.2 86 97.2Z" fill="#58321F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="#512D1D"/>
<path d="M134 97.2C139.026 97.2 143.1 92.1856 143.1 86C143.1 79.8144 139.026 74.8 134 74.8C128.974 74.8 124.9 79.8144 124.9 86C124.9 92.1856 128.974 97.2 134 97.2Z" fill="#58321F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="#512D1D"/>
<path d="M79 88C82.3333 94 87 94.3333 93 89C91.6667 93.6667 89.3333 96 86 96C82.6667 96 80.3333 93.3333 79 88ZM127 88C130.333 94 135 94.3333 141 89C139.667 93.6667 137.333 96 134 96C130.667 96 128.333 93.3333 127 88Z" fill="#945C37"/>
<path d="M88.6 84.9C90.3121 84.9 91.7 83.5121 91.7 81.8C91.7 80.0879 90.3121 78.7 88.6 78.7C86.8879 78.7 85.5 80.0879 85.5 81.8C85.5 83.5121 86.8879 84.9 88.6 84.9Z" fill="#FFFAF0"/>
<path d="M136.6 84.9C138.312 84.9 139.7 83.5121 139.7 81.8C139.7 80.0879 138.312 78.7 136.6 78.7C134.888 78.7 133.5 80.0879 133.5 81.8C133.5 83.5121 134.888 84.9 136.6 84.9Z" fill="#FFFAF0"/>
<path d="M82.6 91.4C83.2627 91.4 83.8 90.8627 83.8 90.2C83.8 89.5373 83.2627 89 82.6 89C81.9372 89 81.4 89.5373 81.4 90.2C81.4 90.8627 81.9372 91.4 82.6 91.4Z" fill="#FFE2BB"/>
<path d="M130.6 91.4C131.263 91.4 131.8 90.8627 131.8 90.2C131.8 89.5373 131.263 89 130.6 89C129.937 89 129.4 89.5373 129.4 90.2C129.4 90.8627 129.937 91.4 130.6 91.4Z" fill="#FFE2BB"/>
              </g></g>
              <g className="leo-mouth">
<path d="M99.8 106C103.933 108 107.333 107.333 110 104C112.667 107.333 116.067 108 120.2 106C119 114 116 118 110 118C104 118 101 113 99.8 106Z" fill="#884737" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="#59311E"/>
<path d="M104.2 113.9C108.067 111.167 112 111.167 116 113.9C112.4 118.033 108.467 118.033 104.2 113.9Z" fill="#F49B8A"/>
<path d="M110 102V104M110 104C109 109 99 110 96.7 104.5M110 104C111 109 121 110 123.3 104.5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" stroke="#59311E"/>
              </g>
              <ellipse className="leo-o" cx="110" cy="112" rx="7" ry="9" fill="#704128" />
<path d="M103 96C103 94 105.333 93 110 93C114.667 93 117 94 117 96C117 99 113 102 110 102C107 102 103 99 103 96Z" fill="#704128" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="#58301D"/>
<path d="M106 95C108.667 94.2 111.333 94.2 114 95C113.333 96.3334 111.333 97 108 97C106 97 105.333 96.3334 106 95Z" fill="#BD895B"/>
            </g>
          </g>
          <g className="leo-wave">
<path d="M145 143C156 148 165 163 169 177C172 187 168 193 162 194C158.667 194.667 156.333 193.333 155 190C151 191 148 187 148 183L137 158L145 143Z" fill="#F5AE56" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" stroke="#60341F"/>
<path d="M168 182C166.667 187.333 164 189.667 160 189C156.667 189 154 186.333 152 181L148 172L150 183C150.667 187.667 152.667 189.333 156 188C160.667 194.667 164.667 194.333 168 187V182Z" fill="#DF9448"/>
<path d="M160 185C160.667 187.667 159.333 189.667 156 191" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" stroke="#794627"/>
          </g>
          <path className="leo-spark" d="M18 30l4 10 10 4-10 4-4 10-4-10-10-4 10-4zM206 70l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FF993F" />
        </g>
      </svg>
    </button>
  </div>
}