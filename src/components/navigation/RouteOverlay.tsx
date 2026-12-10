import { memo } from 'react'
import type { NavigationState } from '@/hooks/useNavigation'

const ROUTE_COLOR = '#F16422'

/** Route, endpoints and the user's live position, drawn inside the map transform. */
export const RouteOverlay = memo(function RouteOverlay({ nav }: { nav: NavigationState }) {
  const { route, originPoint, destPoint, userPoint, accuracyUnits } = nav
  if (nav.status === 'idle' || nav.status === 'same') return null

  const points = route?.map((p) => `${p.x},${p.y}`).join(' ')
  const first = route?.[0]

  return (
    <g style={{ pointerEvents: 'none' }} aria-hidden>
      {points && (
        <>
          <polyline points={points} fill="none" stroke="#ffffff" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={points} fill="none" stroke={ROUTE_COLOR} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {/* Link between the raw GPS dot and the path it was snapped to */}
      {userPoint && first && (
        <line x1={userPoint.x} y1={userPoint.y} x2={first.x} y2={first.y} stroke={ROUTE_COLOR} strokeWidth={3} strokeDasharray="4 6" strokeLinecap="round" />
      )}

      {originPoint && (
        <g>
          <circle cx={originPoint.x} cy={originPoint.y} r={11} fill="#ffffff" />
          <circle cx={originPoint.x} cy={originPoint.y} r={6.5} fill="#008D46" />
        </g>
      )}

      {destPoint && (
        <g transform={`translate(${destPoint.x} ${destPoint.y})`}>
          <path
            d="M0 0 C-4 -9 -15 -17 -15 -29 A15 15 0 1 1 15 -29 C15 -17 4 -9 0 0 Z"
            fill="#17488B"
            stroke="#ffffff"
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <circle cx={0} cy={-29} r={6} fill="#ffffff" />
        </g>
      )}

      {userPoint && (
        <g>
          {accuracyUnits > 8 && <circle cx={userPoint.x} cy={userPoint.y} r={Math.min(accuracyUnits, 120)} fill="#005FA6" fillOpacity={0.14} stroke="#005FA6" strokeOpacity={0.35} strokeWidth={1.5} />}
          <circle cx={userPoint.x} cy={userPoint.y} r={14} fill="#005FA6" className="map-pulse" />
          <circle cx={userPoint.x} cy={userPoint.y} r={11} fill="#ffffff" />
          <circle cx={userPoint.x} cy={userPoint.y} r={7.5} fill="#005FA6" />
        </g>
      )}
    </g>
  )
})
