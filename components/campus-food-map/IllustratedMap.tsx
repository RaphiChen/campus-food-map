"use client";

import { CampusId, CampusZone, Restaurant } from "@/lib/campusFoodMapData";

interface IllustratedMapProps {
  campuses: CampusZone[];
  restaurants: Restaurant[];
  selectedRestaurantId: string | null;
  highlightedRestaurantIds: string[];
  onSelectRestaurant: (restaurantId: string) => void;
  onSelectCampus: (campusId: CampusId) => void;
  userPosition?: {
    x: number;
    y: number;
  } | null;
  compact?: boolean;
}

function UtensilsIcon({ tone }: { tone: string }) {
  return (
    <svg viewBox="0 0 24 24" className="relative z-10 h-5 w-5" fill="none" aria-hidden="true">
      <path
        d="M7 3V9M9 3V9M8 9V21M14 3C14 6.2 15.3 8 17 8V21M17 3C17 5.4 16.2 7.4 14.6 8"
        stroke={tone}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Tree({ x, y, size = 24 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={size * 0.25} cy={size * 0.18} r={size * 0.18} fill="#92C59B" />
      <circle cx={size * 0.4} cy={size * 0.18} r={size * 0.2} fill="#74A97F" />
      <rect x={size * 0.28} y={size * 0.28} width={size * 0.08} height={size * 0.24} rx="3" fill="#856245" />
    </g>
  );
}

export function IllustratedMap({
  campuses,
  restaurants,
  selectedRestaurantId,
  highlightedRestaurantIds,
  onSelectRestaurant,
  onSelectCampus,
  userPosition,
  compact = false
}: IllustratedMapProps) {
  const highlightedSet = new Set(highlightedRestaurantIds);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[36px] border border-[#d2c3a8] bg-[#f5eddc] shadow-[0_30px_80px_rgba(92,78,49,0.14)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(255,255,255,0.7),transparent_24%),radial-gradient(circle_at_82%_18%,rgba(255,255,255,0.65),transparent_18%),linear-gradient(180deg,rgba(253,246,233,0.94),rgba(242,232,212,0.9))]" />
      <div className="absolute inset-0 opacity-35 [background-image:radial-gradient(circle_at_1px_1px,rgba(119,93,60,0.12)_1px,transparent_0)] [background-size:18px_18px]" />

      <svg
        viewBox="0 0 1000 720"
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label="大学城插画地图，包含五所高校、道路、水系与餐厅点位"
      >
        <defs>
          <linearGradient id="river" x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#A8D7F0" />
            <stop offset="100%" stopColor="#7CB8D2" />
          </linearGradient>
          <linearGradient id="road" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" stopColor="#D7C39C" />
            <stop offset="100%" stopColor="#C8AE81" />
          </linearGradient>
        </defs>

        <path
          d="M35 510C130 430 208 470 308 438C388 412 412 314 498 306C610 296 690 420 788 406C870 394 928 282 970 220V720H35Z"
          fill="url(#river)"
          opacity="0.72"
        />

        <path
          d="M106 138C220 160 310 208 414 232C546 262 666 236 820 118"
          stroke="url(#road)"
          strokeWidth="22"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity="0.8"
        />
        <path
          d="M236 590C304 504 394 474 520 450C676 420 760 466 874 576"
          stroke="url(#road)"
          strokeWidth="20"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity="0.76"
        />
        <path
          d="M308 268C370 322 422 352 496 362C618 380 726 330 804 254"
          stroke="#E7D7B9"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity="0.82"
        />

        <ellipse cx="500" cy="354" rx="88" ry="54" fill="#E7E5BC" opacity="0.72" />
        <ellipse cx="500" cy="354" rx="52" ry="28" fill="#D5C188" opacity="0.9" />
        <circle cx="492" cy="352" r="12" fill="#C08856" />
        <circle cx="532" cy="326" r="32" fill="#D4E3B2" opacity="0.82" />
        <circle cx="580" cy="350" r="22" fill="#B4D28D" opacity="0.72" />
        <circle cx="262" cy="486" r="56" fill="#D7E7BC" opacity="0.76" />
        <circle cx="780" cy="528" r="64" fill="#D4E4C0" opacity="0.72" />
        <circle cx="190" cy="230" r="42" fill="#CFE4AA" opacity="0.62" />
        <circle cx="846" cy="188" r="44" fill="#D7E9C0" opacity="0.62" />

        {campuses.map((campus) => (
          <g key={campus.id}>
            <rect
              x={`${campus.x * 10}`}
              y={`${campus.y * 7.2}`}
              width={`${campus.width * 10}`}
              height={`${campus.height * 7.2}`}
              rx="38"
              fill={campus.color}
              opacity="0.92"
              stroke="#FFFFFF"
              strokeWidth="6"
            />
            <rect
              x={`${campus.x * 10 + 16}`}
              y={`${campus.y * 7.2 + 16}`}
              width={`${campus.width * 10 - 32}`}
              height={`${campus.height * 7.2 - 32}`}
              rx="28"
              fill="#FFFFFF"
              opacity="0.24"
            />
          </g>
        ))}

        <Tree x={172} y={108} size={34} />
        <Tree x={232} y={126} size={28} />
        <Tree x={782} y={104} size={32} />
        <Tree x={728} y={136} size={26} />
        <Tree x={466} y={266} size={34} />
        <Tree x={562} y={244} size={28} />
        <Tree x={206} y={550} size={32} />
        <Tree x={262} y={604} size={24} />
        <Tree x={740} y={566} size={32} />
        <Tree x={804} y={610} size={24} />

        <circle cx="502" cy="354" r="8" fill="#7A5034" />
        <circle cx="518" cy="370" r="8" fill="#7A5034" opacity="0.7" />
        <text x="510" y="406" fill="#6D5638" fontSize="18" fontWeight="700" textAnchor="middle">
          中央水塔广场
        </text>

        <text x="104" y="504" fill="#5F7E8E" fontSize="16" fontWeight="700">
          河湾步道
        </text>
        <text x="770" y="660" fill="#5F7E8E" fontSize="16" fontWeight="700">
          杉林缓坡
        </text>
      </svg>

      {campuses.map((campus) => (
        <button
          key={campus.id}
          type="button"
          onClick={() => onSelectCampus(campus.id)}
          className="absolute rounded-[26px] border border-white/80 bg-white/62 px-4 py-3 text-left shadow-[0_20px_45px_rgba(117,97,68,0.12)] backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:bg-white/76"
          style={{
            left: `${campus.x + 1}%`,
            top: `${campus.y + 1}%`,
            width: compact ? `${campus.width - 4}%` : `${campus.width - 2}%`
          }}
        >
          <div className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[#8d7b5c]">Campus</div>
          <div
            className={`${compact ? "text-lg" : "text-xl"} mt-1 font-display tracking-[-0.03em]`}
            style={{ color: campus.textColor }}
          >
            {campus.label}
          </div>
          <div className="mt-1 text-sm font-semibold text-[#473d2a]">{campus.zoneName}</div>
        </button>
      ))}

      {userPosition ? (
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${userPosition.x}%`, top: `${userPosition.y}%` }}
        >
          <div className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4a8ca2]/25 blur-lg" />
          <div className="relative flex h-6 w-6 items-center justify-center rounded-full border-4 border-white bg-[#355d65] shadow-[0_10px_20px_rgba(53,93,101,0.22)]" />
          <div className="mt-2 rounded-full border border-white/80 bg-white/88 px-2 py-1 text-[0.65rem] font-semibold text-[#355d65] shadow-[0_10px_18px_rgba(117,92,65,0.1)]">
            我
          </div>
        </div>
      ) : null}

      {restaurants.map((restaurant) => {
        const isSelected = selectedRestaurantId === restaurant.id;
        const isHighlighted = highlightedSet.has(restaurant.id);

        return (
          <button
            key={restaurant.id}
            type="button"
            onClick={() => onSelectRestaurant(restaurant.id)}
            className="group absolute -translate-x-1/2 -translate-y-1/2 text-left transition duration-300 hover:z-20"
            style={{
              left: `${restaurant.coordinates.x}%`,
              top: `${restaurant.coordinates.y}%`
            }}
          >
            <span
              className={`absolute left-1/2 top-1/2 -z-10 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full blur-xl transition ${
                isSelected ? "opacity-100" : isHighlighted ? "opacity-80" : "opacity-0 group-hover:opacity-60"
              }`}
              style={{ backgroundColor: restaurant.markerTone }}
            />

            <span
              className={`relative flex h-10 w-10 items-center justify-center rounded-[16px] border transition ${
                isSelected
                  ? "border-white bg-[#fff7ea] shadow-[0_18px_30px_rgba(95,68,44,0.25)]"
                  : isHighlighted
                    ? "border-[#fff2d4] bg-[#fff4dd] shadow-[0_14px_24px_rgba(118,83,50,0.22)]"
                    : "border-white/70 bg-[#fff9f0]/92 shadow-[0_12px_22px_rgba(118,92,65,0.16)]"
              }`}
            >
              <span className="absolute inset-[3px] rounded-[12px] bg-white/72" />
              <UtensilsIcon tone={restaurant.markerTone} />
            </span>

            {isHighlighted ? (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#355d65] px-2 py-1 text-[0.58rem] font-semibold tracking-[0.18em] text-white">
                推荐
              </span>
            ) : null}

            <span
              className={`absolute left-1/2 top-[3rem] min-w-max -translate-x-1/2 rounded-full border border-white/80 bg-white/86 px-3 py-1 text-xs font-semibold text-[#3b3125] shadow-[0_12px_22px_rgba(118,92,65,0.12)] backdrop-blur-sm transition ${
                isSelected || isHighlighted ? "opacity-100" : "opacity-0 group-hover:opacity-100"
              }`}
            >
              {restaurant.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
