import { useRef, useState } from "react";

const REGION_MAP_LABELS = [
  { x: 797, y: 207, label: "КАЭР МОРХЕН", angle: -8 },
  { x: 374, y: 277, label: "БЕЛЫЙ САД", angle: -8 },
  { x: 176, y: 492, label: "СКЕЛЛИГЕ", angle: -12 },
  { x: 500, y: 598, label: "ВЕЛЕН", angle: -7 },
  { x: 735, y: 410, label: "НОВИГРАД", angle: -7 },
  { x: 858, y: 646, label: "ТУССЕНТ", angle: -5 },
];

const REGION_VIEWS = {
  "Белый Сад": { x: 246, y: 55, width: 410, height: 287 },
  Велен: { x: 285, y: 278, width: 500, height: 350 },
  Новиград: { x: 560, y: 155, width: 440, height: 308 },
  Скеллиге: { x: 0, y: 173, width: 450, height: 315 },
  "Каэр Морхен": { x: 575, y: 30, width: 425, height: 298 },
  Туссент: { x: 570, y: 370, width: 430, height: 301 },
};

const REGION_SHAPES = {
  "Белый Сад": "M286 111Q318 87 365 98L415 90 457 119 475 159 454 203 441 243 399 262 358 247 326 218 293 200 275 163Z",
  Велен: "M322 308Q365 280 409 303L463 298 499 323 547 312 586 336 629 332 660 369 647 417 669 452 648 497 612 532 565 542 534 574 485 588 439 556 397 537 372 501 343 473 307 448 292 404 310 371Z",
  Новиград: "M628 190Q674 163 715 186L761 177 806 199 842 190 886 216 901 257 876 293 887 329 855 365 811 371 777 351 739 363 704 336 667 328 640 294 616 256Z",
  Скеллиге: "M45 206Q74 193 111 207L126 226 112 248 81 258 50 245ZM113 255Q137 244 157 260L169 279 156 300 128 298 112 279ZM180 191Q203 181 225 196L240 216 229 238 202 235 185 220ZM232 254Q253 247 274 263L282 282 267 300 243 296 229 279ZM73 326Q96 311 119 328L127 348 112 370 87 371 69 353ZM150 369Q177 351 204 369L216 391 202 415 174 416 153 397ZM236 414Q261 404 283 423L290 444 272 465 246 461 232 440Z",
  "Каэр Морхен": "M635 58Q670 43 705 60L739 48 775 66 805 51 839 68 874 55 905 78 923 112 905 144 879 153 851 135 822 149 789 130 754 145 724 124 690 135 659 111 633 89Z",
  Туссент: "M755 478Q790 453 824 475L858 461 895 480 928 471 963 493 985 526 975 563 994 596 973 626 985 664 951 685 911 674 877 691 841 671 804 680 773 653 744 628 754 595 732 565 742 531Z",
};

const FORESTS = [
  [440, 290, 1], [472, 304, .8], [535, 277, .9], [563, 299, 1.1],
  [370, 335, .9], [404, 354, 1.2], [586, 380, 1.1], [604, 410, .9],
  [353, 438, 1], [390, 448, .8], [504, 476, 1.15], [550, 515, .9],
  [660, 322, .8], [881, 403, 1], [740, 558, 1.1],
];

const MOUNTAINS = [
  [655, 90, 1], [690, 105, .8], [722, 84, 1.15], [755, 115, .9],
  [786, 82, 1.2], [820, 108, .9], [851, 87, 1], [878, 119, .85],
  [905, 93, .8], [730, 150, .8], [775, 159, .9], [830, 143, .75],
];

const ROADS = [
  "M369 170 C410 207 435 260 458 315",
  "M369 170 C425 197 490 260 540 370",
  "M458 315 C481 332 512 348 540 370",
  "M540 370 C515 400 491 410 476 420",
  "M476 420 C450 445 424 463 400 470",
  "M400 470 C390 492 385 508 375 518",
  "M476 420 C496 430 514 439 528 443",
  "M528 443 C560 438 590 435 620 433",
  "M448 500 C470 522 488 542 500 560",
  "M540 370 C574 357 597 352 625 354",
  "M625 354 C657 320 681 271 720 230",
  "M720 230 C748 235 776 252 790 286",
  "M790 286 C803 306 809 321 810 335",
  "M720 230 C723 211 733 196 748 183",
  "M720 230 C705 272 680 306 645 315",
  "M190 280 C207 270 223 260 236 250",
  "M190 280 C172 302 155 319 142 334",
  "M190 280 C223 304 252 326 274 348",
  "M190 280 C180 321 174 348 170 376",
  "M224 415 C248 429 272 444 295 460",
  "M760 112 C779 124 790 138 800 150",
  "M870 535 C850 558 836 579 820 600",
  "M870 535 C889 523 907 510 920 500",
  "M870 535 C851 518 860 506 875 500",
  "M870 535 C840 528 810 524 780 520",
];

const LOCAL_ROADS = [
  "M326 145Q346 157 369 170T420 199",
  "M369 170Q353 187 350 211T385 233",
  "M320 145Q336 163 330 185T350 211",
  "M420 199Q431 177 426 156T380 125",
  "M540 370Q558 375 567 360T600 381",
  "M476 420Q493 400 515 408T540 370",
  "M400 470Q423 480 448 500T500 560",
  "M448 500Q430 519 400 520T375 518",
  "M540 370Q540 343 540 330T558 314",
  "M540 370Q576 390 580 410T620 433",
  "M620 433Q615 458 615 495",
  "M620 433Q652 415 681 426T720 450",
  "M720 230Q697 212 683 239T710 265",
  "M720 230Q745 207 757 202T778 181",
  "M720 230Q695 247 690 267T653 288",
  "M790 286Q770 301 780 320T810 335",
  "M190 280Q211 292 213 312T236 334",
  "M190 280Q177 261 181 241T165 222",
  "M142 334Q167 346 186 365T170 376",
  "M224 415Q239 390 256 384T274 348",
  "M760 112Q738 121 741 145T720 164",
  "M870 535Q892 557 884 578T903 612",
  "M820 600Q842 579 851 557T870 535",
  "M870 535Q841 501 825 485T780 470",
  "M920 500Q944 518 930 544T945 570",
];

const TRACKS = [
  "M293 131q25 18 42 17t28 21",
  "M302 188q24-18 37-3t27 19",
  "M340 246q27-20 41-4t28 11",
  "M414 284q22 15 38 6t27 15",
  "M450 343q-24 13-38 30t-34 9",
  "M350 394q25 12 38 1t30 13",
  "M390 490q18-17 33-5t20 18",
  "M436 533q16-10 29 5t20 9",
  "M509 335q20-14 40-3t29-11",
  "M554 453q16 12 30 3t20 11",
  "M610 385q21-17 34-4t26 9",
  "M662 299q18 13 32 2t25 7",
  "M686 246q17-13 30-2t23-11",
  "M747 328q13-19 29-8t27-5",
  "M166 300q14-10 26 3t20 8",
  "M200 387q17-8 26 6t24 5",
  "M275 443q15 9 23 0t21 7",
  "M755 133q13-8 23 4t19 3",
  "M798 167q15 8 25-2t22 4",
  "M831 536q18 10 16 22t15 16",
  "M870 625q-13-15-26-8t-18 20",
  "M911 473q19 10 30 1t18 7",
];

function clampView(view) {
  const width = Math.min(1000, Math.max(160, view.width));
  const height = width * 0.7;
  return {
    x: Math.min(1000 - width, Math.max(0, view.x)),
    y: Math.min(700 - height, Math.max(0, view.y)),
    width,
    height,
  };
}

function viewForLocation(location) {
  const width = 230;
  const height = width * .7;
  return clampView({
    x: location.x - width / 2,
    y: location.y - height / 2,
    width,
    height,
  });
}

function spreadMarkerPositions(locations) {
  const remaining = new Set(locations);
  const positions = Object.fromEntries(
    locations.map((location) => [location.id, { x: location.x, y: location.y }]),
  );

  while (remaining.size > 0) {
    const seed = remaining.values().next().value;
    const cluster = [...remaining].filter((location) => Math.hypot(location.x - seed.x, location.y - seed.y) < 27);
    cluster.forEach((location) => remaining.delete(location));
    if (cluster.length < 2) continue;

    const center = cluster.reduce(
      (point, location) => ({ x: point.x + location.x / cluster.length, y: point.y + location.y / cluster.length }),
      { x: 0, y: 0 },
    );
    const radius = Math.min(20, 10 + cluster.length * 2);
    cluster.forEach((location, index) => {
      const angle = (2 * Math.PI * index) / cluster.length - Math.PI / 2;
      positions[location.id] = {
        x: center.x + Math.cos(angle) * radius,
        y: center.y + Math.sin(angle) * radius,
      };
    });
  }

  return positions;
}

function Map({ activeRegion, locations, selectedLocationId, hoveredLocationId, showMarkers, spreadMarkers, onSelect, onToggleMarkers }) {
  const svgRef = useRef(null);
  const dragRef = useRef(null);
  const [mapState, setMapState] = useState(() => ({
    region: activeRegion,
    focusId: selectedLocationId,
    viewBox: REGION_VIEWS[activeRegion] ?? { x: 0, y: 0, width: 1000, height: 700 },
  }));
  const [isDragging, setIsDragging] = useState(false);
  const { viewBox } = mapState;
  const detailLevel = viewBox.width > 800 ? 0 : viewBox.width > 400 ? 1 : viewBox.width > 250 ? 2 : 3;
  const markerPositions = spreadMarkers ? spreadMarkerPositions(locations) : null;

  if (mapState.region !== activeRegion || mapState.focusId !== selectedLocationId) {
    const regionChanged = mapState.region !== activeRegion;
    const focusedLocation = selectedLocationId
      ? locations.find((location) => location.id === selectedLocationId)
      : null;
    setMapState({
      region: activeRegion,
      focusId: selectedLocationId,
      viewBox: regionChanged
        ? REGION_VIEWS[activeRegion] ?? { x: 0, y: 0, width: 1000, height: 700 }
        : focusedLocation
          ? viewForLocation(focusedLocation)
          : mapState.viewBox,
    });
  }

  function zoom(factor, clientX, clientY) {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const focusX = clientX == null ? rect.width / 2 : clientX - rect.left;
    const focusY = clientY == null ? rect.height / 2 : clientY - rect.top;

    setMapState((current) => {
      const currentView = current.viewBox;
      const nextWidth = Math.min(1000, Math.max(160, currentView.width * factor));
      const nextHeight = nextWidth * .7;
      const mapX = currentView.x + (focusX / rect.width) * currentView.width;
      const mapY = currentView.y + (focusY / rect.height) * currentView.height;

      return {
        ...current,
        viewBox: clampView({
          x: mapX - (focusX / rect.width) * nextWidth,
          y: mapY - (focusY / rect.height) * nextHeight,
          width: nextWidth,
          height: nextHeight,
        }),
      };
    });
  }

  function handleWheel(event) {
    event.preventDefault();
    zoom(event.deltaY < 0 ? .86 : 1.16, event.clientX, event.clientY);
  }

  function handlePointerDown(event) {
    if (event.target.closest(".map-marker")) return;
    const rect = svgRef.current.getBoundingClientRect();
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      viewBox: mapState.viewBox,
      width: rect.width,
      height: rect.height,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
  }

  function handlePointerMove(event) {
    if (!dragRef.current) return;
    const drag = dragRef.current;
    setMapState((current) => ({
      ...current,
      viewBox: clampView({
        ...drag.viewBox,
        x: drag.viewBox.x - ((event.clientX - drag.x) / drag.width) * drag.viewBox.width,
        y: drag.viewBox.y - ((event.clientY - drag.y) / drag.height) * drag.viewBox.height,
      }),
    }));
  }

  function stopDragging() {
    dragRef.current = null;
    setIsDragging(false);
  }

  return (
    <div className="map-canvas">
      <div className="map-map-title">
        <span className="map-title-mark">N</span>
        <span>СЕВЕРНЫЕ КОРОЛЕВСТВА</span>
      </div>
      <div className="map-controls" aria-label="Управление картой">
        <div className="zoom-controls">
          <button onClick={() => zoom(.82)} type="button" aria-label="Приблизить карту">+</button>
          <button onClick={() => zoom(1.22)} type="button" aria-label="Отдалить карту">−</button>
        </div>
        <button className="map-control-button" onClick={() => {
          setMapState((current) => ({
            ...current,
            viewBox: REGION_VIEWS[activeRegion] ?? { x: 0, y: 0, width: 1000, height: 700 },
          }));
        }} type="button" title="Сбросить масштаб">
          <span aria-hidden="true">⌖</span><span className="control-label">Сбросить</span>
        </button>
        <button className="map-control-button" onClick={onToggleMarkers} type="button" title={showMarkers ? "Скрыть отметки" : "Показать отметки"}>
          <span aria-hidden="true">{showMarkers ? "◉" : "◎"}</span><span className="control-label">{showMarkers ? "Скрыть отметки" : "Показать отметки"}</span>
        </button>
      </div>
      <svg
        ref={svgRef}
        className={`world-map ${isDragging ? "is-dragging" : ""}`}
        data-detail={detailLevel}
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`Схематическая карта с ${locations.length} отметками`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
      >
        <defs>
          <pattern id="sea-grain" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M2 9q6-3 12 0t12 0M-8 25q6-3 12 0t12 0t12 0" fill="none" stroke="#99a49a" strokeWidth=".7" opacity=".24" />
          </pattern>
          <pattern id="land-grain" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M4 7h1M19 18h1M9 25h1M24 4h1" stroke="#766f55" strokeWidth="1.2" opacity=".27" />
          </pattern>
          <filter id="paper-texture">
            <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="12" />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer><feFuncA type="table" tableValues="0 .07" /></feComponentTransfer>
          </filter>
          <filter id="pin-shadow" x="-60%" y="-60%" width="220%" height="220%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="1.3" floodColor="#201e18" floodOpacity=".42" />
          </filter>
          <symbol id="tree" viewBox="-12 -16 24 32">
            <path d="M0-15-9 1h6l-7 9h7v6h6v-6h7L3 1h6z" />
          </symbol>
          <symbol id="peak" viewBox="-18 -18 36 36">
            <path d="M-17 13-4-14 3-2 8-10 18 13z" />
            <path d="m-4-14 4 9 3 3 5-8" className="snow-cap" />
          </symbol>
        </defs>

        <rect width="1000" height="700" fill="#75847e" />
        <rect width="1000" height="700" fill="url(#sea-grain)" />
        <path className="mainland-shadow" d="M287 58Q343 45 390 67L441 54 481 77 529 61 574 77 621 58 666 79 718 61 759 79 811 64 854 84 901 70 946 96 1000 82V700H382Q342 679 329 641L310 602Q290 575 310 548L287 520Q269 486 296 453L276 420Q265 385 291 358L270 327Q253 296 280 266L261 232Q249 198 278 169L262 132Q258 96 287 58Z" />
        <path className="mainland" d="M287 58Q343 45 390 67L441 54 481 77 529 61 574 77 621 58 666 79 718 61 759 79 811 64 854 84 901 70 946 96 1000 82V700H382Q342 679 329 641L310 602Q290 575 310 548L287 520Q269 486 296 453L276 420Q265 385 291 358L270 327Q253 296 280 266L261 232Q249 198 278 169L262 132Q258 96 287 58Z" />
        <path className="land-texture" d="M287 58Q343 45 390 67L441 54 481 77 529 61 574 77 621 58 666 79 718 61 759 79 811 64 854 84 901 70 946 96 1000 82V700H382Q342 679 329 641L310 602Q290 575 310 548L287 520Q269 486 296 453L276 420Q265 385 291 358L270 327Q253 296 280 266L261 232Q249 198 278 169L262 132Q258 96 287 58Z" />
        <rect className="paper-overlay" width="1000" height="700" filter="url(#paper-texture)" opacity=".42" />

        <g className="islands">
          <path d="M49 218q18-20 41-11l21 14-7 24-22 8-25-9zM114 263q16-14 31-4l11 18-12 21-22-5-14-14zM180 199q17-13 34-4l16 21-10 18-28-2-15-17zM233 262q16-14 31-4l14 20-9 18-24 0-17-15zM74 332q15-18 33-10l13 17-11 20-23 4-16-14zM151 375q19-15 38-5l13 20-12 23-25 2-17-17zM238 421q18-17 36-8l15 18-13 22-24 4-16-17zM88 441q15-11 27-4l9 15-12 13-19-2-11-10z" />
        </g>
        <g className="island-texture">
          <path d="M49 218q18-20 41-11l21 14-7 24-22 8-25-9zM114 263q16-14 31-4l11 18-12 21-22-5-14-14zM180 199q17-13 34-4l16 21-10 18-28-2-15-17zM233 262q16-14 31-4l14 20-9 18-24 0-17-15zM74 332q15-18 33-10l13 17-11 20-23 4-16-14zM151 375q19-15 38-5l13 20-12 23-25 2-17-17zM238 421q18-17 36-8l15 18-13 22-24 4-16-17zM88 441q15-11 27-4l9 15-12 13-19-2-11-10z" />
        </g>

        <g className="topography">
          <path d="M314 145q50-45 99-12t96-4q41-39 79-2t90-7q52-29 92 14t94-3" />
          <path d="M306 158q52-43 101-10t98-4q41-36 78-1t91-7q54-28 92 15t93-2" />
          <path d="M310 173q51-39 99-8t97-4q41-32 78 0t90-7q52-24 90 18t92-1" />
          <path d="M337 300q45-36 88-5t81-12q34-30 70-1t79-5q48-25 81 9" />
          <path d="M330 313q46-33 89-3t80-11q35-27 70 0t80-5q47-22 80 10" />
          <path d="M349 510q40-32 76-5t78-9q34-23 66-2t77-6q38-19 72 8" />
          <path d="M355 524q39-29 75-4t77-8q33-21 65-1t76-6q39-16 71 9" />
          <path d="M606 250q34-27 65-7t64-6q31-26 60-1t56-7" />
          <path d="M610 263q34-24 65-5t64-5q31-23 60 0t55-6" />
          <path d="M690 460q39-26 75-2t73-8q34-22 64 5" />
        </g>

        <g className="rivers">
          <path d="M453 113q31 39 5 70t20 65q19 29-8 59t6 55q25 29 1 61t-2 60q20 34-5 66t-6 68" />
          <path d="M625 123q-23 36-7 63t-22 54q-18 25-2 48t-17 51" />
          <path d="M529 364q40-16 69 1t55-11q31-13 57 4" />
          <path d="M424 462q-22 25-2 50t-12 49" />
          <path className="river-highlight" d="M456 115q31 39 5 70t20 65q19 29-8 59t6 55q25 29 1 61t-2 60q20 34-5 66t-6 68" />
        </g>
        <g className="roads">
          {ROADS.map((path) => <path key={path} d={path} />)}
        </g>
        <g className="local-roads">
          {LOCAL_ROADS.map((path) => <path key={path} d={path} />)}
        </g>
        <g className={`zoom-detail detail-${detailLevel}`}>
          <g className="tracks">
            {TRACKS.map((path) => <path key={path} d={path} />)}
          </g>
          <g className="detail-labels">
            <text x="298" y="126">МЕЛЬНИЧНЫЙ ТРАКТ</text>
            <text x="516" y="343">СТАРАЯ ПОЧТОВАЯ ДОРОГА</text>
            <text x="650" y="276">ПОНТАРСКИЙ ТРАКТ</text>
            <text x="830" y="461">ВИНОГРАДНАЯ ТРОПА</text>
            <text x="150" y="321">ПРИБРЕЖНАЯ ДОРОГА</text>
          </g>
          <g className="landmarks">
            <circle cx="453" cy="268" r="13" /><circle cx="453" cy="268" r="7" />
            <circle cx="625" cy="354" r="13" /><circle cx="625" cy="354" r="7" />
            <circle cx="790" cy="286" r="13" /><circle cx="790" cy="286" r="7" />
            <circle cx="448" cy="424" r="13" /><circle cx="448" cy="424" r="7" />
            <circle cx="870" cy="535" r="13" /><circle cx="870" cy="535" r="7" />
          </g>
        </g>
        <g className="region-borders">
          <path d="M465 270q87 26 151 3t122-49M445 300q61 71 83 145t-8 117M631 312q56 47 118 63t91 73" />
        </g>
        {REGION_SHAPES[activeRegion] && (
          <g className="selected-region">
            <path d={REGION_SHAPES[activeRegion]} />
            <path className="region-outline" d={REGION_SHAPES[activeRegion]} />
          </g>
        )}
        <g className="mountains">
          {MOUNTAINS.map(([x, y, scale]) => (
            <use href="#peak" key={`${x}-${y}`} x={x - 18 * scale} y={y - 18 * scale} width={36 * scale} height={36 * scale} />
          ))}
        </g>
        <g className="forests">
          {FORESTS.map(([x, y, scale]) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${scale})`}>
              <use href="#tree" x="-24" y="-8" width="19" height="25" />
              <use href="#tree" x="-4" y="-16" width="22" height="29" />
              <use href="#tree" x="14" y="-5" width="17" height="23" />
            </g>
          ))}
        </g>
        <g className="region-names">
          {REGION_MAP_LABELS.map((region) => (
            <text key={region.label} x={region.x} y={region.y} transform={`rotate(${region.angle} ${region.x} ${region.y})`}>{region.label}</text>
          ))}
        </g>
        <text className="sea-name" x="50" y="550" transform="rotate(-72 50 550)">МОРЕ СЕДЬМИ ОСТРОВОВ</text>
        <text className="sea-name" x="160" y="595" transform="rotate(-18 160 595)">ВЕЛИКОЕ МОРЕ</text>
        <g className="map-compass" transform="translate(944 132)">
          <circle r="27" />
          <path d="M0-20 5 0 0 20-5 0zM-20 0 0-5 20 0 0 5z" />
          <text y="-34">N</text>
        </g>

        {showMarkers && (
          <g className="location-markers">
            {locations.map((location) => {
              const active = location.id === selectedLocationId || location.id === hoveredLocationId;
              const position = markerPositions?.[location.id] ?? location;
              return (
                <g
                  key={location.id}
                  className={`map-marker category-${location.type} ${active ? "is-active" : ""}`}
                  transform={`translate(${position.x} ${position.y})`}
                  role="button"
                  tabIndex="0"
                  aria-label={`${location.name}, ${location.region}`}
                  aria-pressed={location.id === selectedLocationId}
                  onClick={() => onSelect(location)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelect(location);
                    }
                  }}
                >
                  {active && <circle className="pin-ring" r="13" />}
                  <circle className="pin-disc" r="8" filter="url(#pin-shadow)" />
                  <text className="pin-glyph" y="3">{location.type === "settlement" ? "⌂" : location.type === "monster" ? "!" : location.type === "treasure" ? "◇" : location.type === "power" ? "△" : location.type === "merchant" ? "¢" : location.type === "gwent" ? "♠" : "•"}</text>
                  <text className="pin-label" x="11" y="-9">{location.name}</text>
                </g>
              );
            })}
          </g>
        )}
      </svg>
      <div className="map-footer">
        <span>ПЕРЕТАСКИВАЙТЕ КАРТУ <i /> КОЛЕСО МЫШИ — МАСШТАБ</span>
        <span>СХЕМА МЕСТНОСТИ</span>
      </div>
    </div>
  );
}

export { Map };
