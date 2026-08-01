const DESIGN_WIDTH = 1920;
const DESIGN_HEIGHT = 1080;
const GROUND_Y = 865;
const GRAVITY = 650;
const LIFT_VELOCITY_Y = -850;
const LIFT_METER_PHASE_AT_APEX = Math.PI * 1.05;
const LIFT_METER_SPEED = LIFT_METER_PHASE_AT_APEX / (Math.abs(LIFT_VELOCITY_Y) / GRAVITY);
const LIFT_SPIN_SPEED = 180;
const FLIGHT_SPIN_SPEED = 430;
const METER_START_X = 620;
const METER_TRAVEL_WIDTH = 680;
const METER_GREEN_ZONE_WIDTH = 165;
const METER_MISS_ZONE_RATIO = 0.17;
const soundBuffers = new Map();
const audioState = {
	isMuted: false,
	isPlaying: false,
	bgmSource: null,
	bgmGainNode: null
};

let scene = {
	name: "",
	phase: "idle",
	time: 0
};

runOnStartup(async runtime => {
	runtime.addEventListener("beforeprojectstart", () => onBeforeProjectStart(runtime));
});

async function onBeforeProjectStart(runtime) {
	await preloadSound(runtime, "sopa_vurma_sesi");
	await preloadSound(runtime, "fon");

	runtime.addEventListener("afteranylayoutstart", event => setupLayout(runtime, event.layout));
	runtime.addEventListener("tick", () => tick(runtime));
	runtime.addEventListener("pointerdown", event => pointerDown(runtime, event));
	runtime.addEventListener("keydown", event => keyDown(runtime, event));

	window.addEventListener("pointermove", event => pointerMove(runtime, event));
	window.addEventListener("mousemove", event => pointerMove(runtime, event));

	document.addEventListener("fullscreenchange", () => {
		if (scene.fullscreenButton)
			setAudioButtonFrame(scene.fullscreenButton, document.fullscreenElement ? 1 : 0);
	});

	startBackgroundMusic(runtime);
}

function setupLayout(runtime, layout) {
	scene = {
		name: layout.name,
		phase: "idle",
		time: 0
	};

	layout.scrollTo(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2);

	if (layout.name === "Menu")
		setupMenu(runtime);
	else if (layout.name === "NasilOynanir")
		setupHowTo(runtime);
	else if (layout.name === "Oyun")
		setupGame(runtime);

	setupTopRightControls(runtime);
	startBackgroundMusic(runtime);
	updateBgmVolume(runtime);
}

function setupMenu(runtime) {
	makeSprite(runtime, "ProtoBackground", "Game", 960, 540, 1920, 1080);

	const panel = makeSprite(runtime, "ProtoPanel", "UI", 960, 500, 1180, 790);
	panel.opacity = 0.88;
	panel.colorRgb = [0.10, 0.22, 0.27];

	makeText(runtime, "ÇİLİNG AĞAÇ", 410, 170, 1100, 130, 67, [1, 0.86, 0.33], "center", true);
	makeText(runtime, "Azerbaycan'ın geleneksel beceri oyunu", 510, 300, 900, 70, 28, [0.94, 0.98, 0.94], "center", false);
	makeText(runtime, "Çilingi kaldır • Doğru zamanda vur • 3 Sopayı devir!", 440, 395, 1040, 80, 25, [0.78, 0.91, 0.83], "center", false);

	scene.startButton = makeSprite(runtime, "ProtoButton", "UI", 960, 590, 520, 135);
	scene.startLabel = makeText(runtime, "OYUNA BAŞLA", 700, 550, 520, 80, 32, [0.08, 0.22, 0.20], "center", true);

	scene.howToButton = makeSprite(runtime, "ProtoButton", "UI", 960, 755, 520, 125);
	scene.howToButton.colorRgb = [0.70, 0.91, 0.84];
	makeText(runtime, "NASIL OYNANIR?", 700, 718, 520, 75, 29, [0.08, 0.22, 0.20], "center", true);

	makeText(runtime, "Fare, dokunmatik ekran veya BOŞLUK tuşu", 610, 875, 700, 55, 20, [0.88, 0.94, 0.90], "center", false);
}

function setupHowTo(runtime) {
	makeSprite(runtime, "ProtoBackground", "Game", 960, 540, 1920, 1080);

	const panel = makeSprite(runtime, "ProtoPanel", "UI", 960, 520, 1530, 900);
	panel.opacity = 0.96;
	panel.colorRgb = [0.07, 0.18, 0.22];

	makeText(runtime, "NASIL OYNANIR?", 510, 90, 900, 100, 48, [1, 0.86, 0.33], "center", true);

	makeText(runtime, "1", 285, 235, 90, 90, 43, [1, 0.78, 0.25], "center", true);
	makeText(runtime, "İlk dokunuşta uzun sopayla küçük çilingi havaya kaldır.", 390, 220, 1150, 110, 25, [0.93, 0.98, 0.94], "left", false);

	makeText(runtime, "2", 285, 365, 90, 90, 43, [1, 0.78, 0.25], "center", true);
	makeText(runtime, "Çiling havadayken alttaki sarı işaret hareket etmeye başlar.", 390, 350, 1150, 110, 25, [0.93, 0.98, 0.94], "left", false);

	makeText(runtime, "3", 285, 495, 90, 90, 43, [1, 0.78, 0.25], "center", true);
	makeText(runtime, "Yalnızca sarı işaret yeşil bölgedeyken hedef sopaya vurabilirsin. Gri ve kırmızı alanlar ıska sayılır!", 390, 470, 1150, 135, 25, [0.93, 0.98, 0.94], "left", false);

	scene.demoMeterBack = makeSprite(runtime, "ProtoPanel", "UI", 960, 660, 700, 52);
	scene.demoMeterBack.colorRgb = [0.12, 0.24, 0.24];
	[scene.demoMeterMissLeft, scene.demoMeterMissRight] = makeMeterMissZones(runtime, 660);
	scene.demoMeterZone = makeSprite(runtime, "ProtoPanel", "UI", 960, 660, METER_GREEN_ZONE_WIDTH, 35);
	scene.demoMeterZone.colorRgb = [0.24, 0.82, 0.43];
	scene.demoMeterMarker = makeSprite(runtime, "ProtoPanel", "UI", METER_START_X, 660, 24, 45);
	scene.demoMeterMarker.colorRgb = [1, 0.75, 0.12];
	makeText(runtime, "KARAVANA", 585, 690, 150, 45, 16, [0.74, 0.84, 0.78], "center", false);
	makeText(runtime, "TAM İSABET!", 875, 690, 170, 45, 16, [0.50, 1, 0.61], "center", true);
	makeText(runtime, "KARAVANA", 1185, 690, 150, 45, 16, [0.74, 0.84, 0.78], "center", false);

	makeText(runtime, "4", 285, 770, 90, 90, 43, [1, 0.78, 0.25], "center", true);
	makeText(runtime, "3 atışta 3 sopayı da devirebilirsen oyunu kazanırsın. Iska geçersen tekrar denersin!", 390, 755, 1150, 110, 25, [0.93, 0.98, 0.94], "left", false);

	scene.howToBackButton = makeSprite(runtime, "ProtoButton", "UI", 685, 935, 410, 105);
	scene.howToBackButton.colorRgb = [0.70, 0.91, 0.84];
	makeText(runtime, "ANA MENÜ", 480, 905, 410, 60, 23, [0.08, 0.22, 0.20], "center", true);

	scene.howToPlayButton = makeSprite(runtime, "ProtoButton", "UI", 1235, 935, 410, 105);
	makeText(runtime, "OYUNA BAŞLA", 1030, 905, 410, 60, 23, [0.08, 0.22, 0.20], "center", true);
}

function setupGame(runtime) {
	makeSprite(runtime, "ProtoBackground", "Game", 960, 540, 1920, 1080);

	// Create 3 Target Sticks standing on the right side of the ground
	const targetXPositions = [1450, 1600, 1750];
	scene.targetSticks = [];
	for (let i = 0; i < 3; i++) {
		const stickX = targetXPositions[i];
		const stickY = GROUND_Y - 70;
		const stickSprite = makeSprite(runtime, "sopa", "Game", stickX, stickY, 36, 145);
		stickSprite.angleDegrees = 0;
		scene.targetSticks.push({
			sprite: stickSprite,
			standing: true,
			falling: false,
			x: stickX,
			y: stickY,
			vx: 0,
			vy: 0,
			angularVelocity: 0,
			angle: 0
		});
	}

	scene.chilingStartX = 415;
	scene.chilingStartY = GROUND_Y - 8;
	scene.character = makeSprite(runtime, "ProtoCharacter", "Game", 325, 870, 300, 420);
	scene.character.setAnimation("Hazir", "beginning");
	scene.chiling = makeSprite(runtime, "ProtoChiling", "Game", scene.chilingStartX, scene.chilingStartY, 112, 31.5);
	scene.chiling.angleDegrees = -8;
	scene.impact = makeSprite(runtime, "ProtoImpact", "Game", scene.chilingStartX, 655, 200, 200);
	scene.impact.isVisible = false;

	const topPanel = makeSprite(runtime, "ProtoPanel", "UI", 860, 85, 1500, 130);
	topPanel.opacity = 0.90;
	topPanel.colorRgb = [0.08, 0.16, 0.22];

	const leftChip = makeSprite(runtime, "ProtoPanel", "UI", 215, 85, 210, 65);
	leftChip.opacity = 0.85;
	leftChip.colorRgb = [0.15, 0.28, 0.35];

	const rightChip = makeSprite(runtime, "ProtoPanel", "UI", 1475, 85, 250, 65);
	rightChip.opacity = 0.85;
	rightChip.colorRgb = [0.15, 0.28, 0.35];

	scene.roundText = makeText(runtime, "ATIŞ 1 / 3", 110, 52, 210, 65, 24, [1, 0.88, 0.35], "center", true);
	scene.scoreText = makeText(runtime, "DEVRİLEN: 0 / 3", 1350, 52, 250, 65, 23, [0.35, 0.95, 0.55], "center", true);
	scene.message = makeText(runtime, "Çilingi kaldırmak için dokun!", 430, 38, 860, 50, 28, [1, 0.88, 0.35], "center", true);
	scene.hint = makeText(runtime, "İlk dokunuş: kaldır • İkinci dokunuş: havada vur ve sopayı devir!", 450, 90, 820, 40, 17, [0.80, 0.92, 0.86], "center", false);

	scene.meterLabel = makeText(runtime, "VURUŞ ZAMANLAMASI", 710, 910, 500, 45, 18, [0.91, 0.97, 0.92], "center", true);
	scene.meterBack = makeSprite(runtime, "ProtoPanel", "UI", 960, 990, 700, 52);
	scene.meterBack.colorRgb = [0.12, 0.24, 0.24];
	[scene.meterMissLeft, scene.meterMissRight] = makeMeterMissZones(runtime, 990);
	scene.meterZone = makeSprite(runtime, "ProtoPanel", "UI", 960, 990, METER_GREEN_ZONE_WIDTH, 35);
	scene.meterZone.colorRgb = [0.24, 0.82, 0.43];
	scene.meterMarker = makeSprite(runtime, "ProtoPanel", "UI", METER_START_X, 990, 24, 45);
	scene.meterMarker.colorRgb = [1, 0.75, 0.12];
	scene.meterMarker.isVisible = false;

	scene.round = 1;
	scene.maxRounds = 3;
	scene.targetsHit = 0;
	scene.phase = "ready";
	scene.phaseTime = 0;
	scene.vx = 0;
	scene.vy = 0;
	scene.quality = 0;
	scene.isHit = false;
	scene.hasCollided = false;
	scene.failReason = "";
	scene.impactTimer = 0;
	scene.meter = 0;
	scene.finalPanel = null;
	scene.resultButton = null;
	scene.menuButton = null;
}

function tick(runtime) {
	const dt = Math.min(runtime.dt, 1 / 20);
	scene.time += dt;

	if (scene.name === "Menu") {
		if (scene.startButton) {
			const pulse = 1 + Math.sin(scene.time * 3.2) * 0.025;
			scene.startButton.width = 520 * pulse;
			scene.startButton.height = 150 * pulse;
		}
		return;
	}

	if (scene.name === "NasilOynanir") {
		if (scene.demoMeterMarker) {
			const demoValue = (Math.sin(scene.time * 3.2 - Math.PI / 2) + 1) / 2;
			scene.demoMeterMarker.x = METER_START_X + demoValue * METER_TRAVEL_WIDTH;
		}
		return;
	}

	if (scene.name !== "Oyun")
		return;

	scene.phaseTime += dt;
	if (scene.phase === "lift") {
		scene.meter = (Math.sin(scene.phaseTime * LIFT_METER_SPEED - Math.PI / 2) + 1) / 2;
		scene.meterMarker.x = METER_START_X + scene.meter * METER_TRAVEL_WIDTH;
		scene.meterMarker.isVisible = true;

		// 1. Vuruş (Yerden havalanma): Hazir -> Kaldir -> Vur -> Kaldir (Kaldir pozunda bekler)
		if (scene.phaseTime < 0.10) {
			if (scene.character.animationName !== "Kaldir")
				scene.character.setAnimation("Kaldir", "beginning");
		}
		else if (scene.phaseTime < 0.26) {
			if (scene.character.animationName !== "Vur")
				scene.character.setAnimation("Vur", "beginning");
		}
		else {
			// Havada 2. vuruşu beklerken Kaldir pozunda kalır
			if (scene.character.animationName !== "Kaldir")
				scene.character.setAnimation("Kaldir", "beginning");
		}
	}
	else {
		scene.meterMarker.isVisible = false;
	}

	if (scene.phase === "flight") {
		// 2. Vuruş (Havadakine vurma): (Kaldir'dan başlar) -> Vur -> Kaldir -> Hazir
		if (scene.phaseTime < 0.14) {
			if (scene.character.animationName !== "Vur")
				scene.character.setAnimation("Vur", "beginning");
		}
		else if (scene.phaseTime < 0.32) {
			if (scene.character.animationName !== "Kaldir")
				scene.character.setAnimation("Kaldir", "beginning");
		}
		else {
			if (scene.character.animationName !== "Hazir")
				scene.character.setAnimation("Hazir", "beginning");
		}
	}

	if (scene.impactTimer > 0) {
		scene.impactTimer -= dt;
		scene.impact.isVisible = true;
		scene.impact.width += 420 * dt;
		scene.impact.height += 420 * dt;
		scene.impact.opacity = Math.max(0, scene.impactTimer / 0.24);
	}
	else {
		scene.impact.isVisible = false;
	}

	if (scene.phase === "lift" || scene.phase === "flight" || scene.phase === "round-result") {
		const currentTarget = scene.targetSticks ? scene.targetSticks[scene.round - 1] : null;
		const isLanded = (scene.phase === "round-result" || (scene.phase === "flight" && scene.hasCollided)) && scene.chiling.y >= GROUND_Y - 8 && scene.vy >= 0;

		if (!isLanded) {
			scene.vy += GRAVITY * dt;
			scene.chiling.x += scene.vx * dt;
			scene.chiling.y += scene.vy * dt;
			scene.chiling.angleDegrees += (scene.phase === "flight" ? FLIGHT_SPIN_SPEED : LIFT_SPIN_SPEED) * dt;
		}
		else {
			scene.chiling.y = GROUND_Y - 8;
			scene.chiling.angleDegrees = 0;
			scene.vx = 0;
			scene.vy = 0;
		}

		if (scene.phase === "lift" && scene.chiling.y >= GROUND_Y && scene.vy > 0) {
			showFail(runtime, "Çiling yere düştü! Vuruş yapamadın.");
		}
		else if (scene.phase === "flight") {
			if (
				scene.isHit &&
				!scene.hasCollided &&
				currentTarget &&
				currentTarget.standing &&
				scene.chiling.testOverlap(currentTarget.sprite)
			) {
				scene.hasCollided = true;
				playSound(runtime, "sopa_vurma_sesi");
				scene.impact.x = currentTarget.x;
				scene.impact.y = currentTarget.y - 15;
				scene.impact.width = 170;
				scene.impact.height = 170;
				scene.impact.opacity = 1;
				scene.impactTimer = 0.3;

				// 1. Target stick tips over right at its standing spot & lies flat (90 degrees)
				currentTarget.standing = false;
				currentTarget.falling = true;
				currentTarget.vx = 35;
				currentTarget.vy = -50;
				currentTarget.angularVelocity = 360;
				currentTarget.angle = 0;

				// 2. ProtoChiling drops straight down onto the ground & lies flat (0 degrees)
				scene.vx = 25;
				scene.vy = 160;

				scene.targetsHit++;
				scene.scoreText.text = `DEVRİLEN: ${scene.targetsHit} / 3`;

				if (scene.round < scene.maxRounds) {
					scene.message.text = "TAM İSABET! SOPAYI DEVİRDİN!";
					scene.message.fontColor = [0.24, 0.95, 0.45];
					scene.hint.text = "Harika vuruş! Sonraki atışın hazırlanıyor…";
					scene.phase = "round-result";
					scene.phaseTime = 0;
				}
				else {
					showWin(runtime);
				}
			}
			else if (!scene.isHit && scene.chiling.y >= GROUND_Y - 8 && scene.vy > 0) {
				scene.chiling.y = GROUND_Y - 8;
				showFail(runtime, scene.failReason || "Karavana! Sopayı vuramadın.");
			}
		}
	}

	if (scene.phase === "round-result" && scene.phaseTime >= 1.6) {
		if (scene.round < scene.maxRounds) {
			scene.round++;
			resetRound();
		}
	}

	// Update target sticks tipping over right at their spot
	if (scene.targetSticks) {
		for (const stick of scene.targetSticks) {
			if (stick.falling) {
				stick.vy += GRAVITY * 1.4 * dt;
				stick.x += stick.vx * dt;
				stick.y += stick.vy * dt;
				stick.angle += stick.angularVelocity * dt;

				if (stick.angle >= 90) {
					stick.angle = 90;
					stick.angularVelocity = 0;
				}

				stick.sprite.x = stick.x;
				stick.sprite.y = stick.y;
				stick.sprite.angleDegrees = stick.angle;

				const stickGroundY = GROUND_Y - 18;
				if (stick.y >= stickGroundY) {
					stick.y = stickGroundY;
					stick.sprite.y = stickGroundY;
					stick.angle = 90;
					stick.sprite.angleDegrees = 90;
					stick.vy = 0;
					stick.vx = 0;
					stick.angularVelocity = 0;
					stick.falling = false;
				}
			}
		}
	}
}

function pointerDown(runtime, event) {
	unlockAudio(runtime);

	if (scene.name !== "Menu" && scene.name !== "NasilOynanir" && scene.name !== "Oyun")
		return;

	const layer = runtime.layout.getLayer("UI");
	const [x, y] = layer.cssPxToLayer(event.clientX, event.clientY);

	if (scene.soundButton && scene.soundButton.containsPoint(x, y)) {
		toggleMute(runtime);
		return;
	}

	if (scene.fullscreenButton && scene.fullscreenButton.containsPoint(x, y)) {
		toggleFullscreen();
		return;
	}

	if (scene.homeButton && scene.homeButton.containsPoint(x, y)) {
		runtime.goToLayout("Menu");
		return;
	}

	if (scene.name === "Menu") {
		if (scene.startButton && scene.startButton.containsPoint(x, y))
			runtime.goToLayout("Oyun");
		else if (scene.howToButton && scene.howToButton.containsPoint(x, y))
			runtime.goToLayout("NasilOynanir");
		return;
	}

	if (scene.name === "NasilOynanir") {
		if (scene.howToBackButton && scene.howToBackButton.containsPoint(x, y))
			runtime.goToLayout("Menu");
		else if (scene.howToPlayButton && scene.howToPlayButton.containsPoint(x, y))
			runtime.goToLayout("Oyun");
		return;
	}

	if (scene.phase === "ready")
		liftChiling(runtime);
	else if (scene.phase === "lift")
		hitChiling(runtime);
	else if (scene.phase === "final-win" || scene.phase === "final-fail") {
		if (scene.resultButton && scene.resultButton.containsPoint(x, y))
			runtime.goToLayout("Oyun");
		else if (scene.menuButton && scene.menuButton.containsPoint(x, y))
			runtime.goToLayout("Menu");
	}
}

function keyDown(runtime, event) {
	unlockAudio(runtime);

	if (event.code === "Escape" && (scene.name === "Oyun" || scene.name === "NasilOynanir")) {
		runtime.goToLayout("Menu");
		return;
	}

	if (event.code !== "Space" && event.code !== "Enter")
		return;

	if (scene.name === "Menu" || scene.name === "NasilOynanir")
		runtime.goToLayout("Oyun");
	else if (scene.name === "Oyun") {
		if (scene.phase === "ready")
			liftChiling(runtime);
		else if (scene.phase === "lift")
			hitChiling(runtime);
		else if (scene.phase === "final-win" || scene.phase === "final-fail")
			runtime.goToLayout("Oyun");
	}
}

function liftChiling(runtime) {
	scene.phase = "lift";
	scene.characterHitSoundPlayed = true;
	playSound(runtime, "sopa_vurma_sesi");
	scene.character.setAnimation("Kaldir", "beginning");
	scene.phaseTime = 0;
	scene.vx = 45;
	scene.vy = LIFT_VELOCITY_Y;
	scene.message.text = "ŞİMDİ! ÇİLİNG HAVADAYKEN VUR!";
	scene.message.fontColor = [1, 0.86, 0.33];
	scene.hint.text = "Sarı işaret yeşil bölgenin merkezindeyken vur!";
}

function hitChiling(runtime) {
	scene.quality = clamp(1 - Math.abs(scene.meter - 0.5) * 2, 0, 1);
	const isInRedMissZone =
		scene.meter <= METER_MISS_ZONE_RATIO ||
		scene.meter >= 1 - METER_MISS_ZONE_RATIO;
	const greenZoneHalfRatio = METER_GREEN_ZONE_WIDTH / METER_TRAVEL_WIDTH / 2;
	const isInGreenHitZone = Math.abs(scene.meter - 0.5) <= greenZoneHalfRatio;
	scene.phase = "flight";
	scene.characterHitSoundPlayed = !isInRedMissZone;
	scene.character.setAnimation("Vur", "beginning");
	scene.phaseTime = 0;
	scene.hasCollided = false;

	scene.isHit = false;

	if (isInRedMissZone) {
		scene.failReason = "Iska geçti! Sopaya vuramadın.";
		scene.message.text = "ISKA GEÇTİ!";
		scene.message.fontColor = [1, 0.45, 0.35];
		scene.hint.text = "Sarı işaret kırmızı alandaydı; çilinge temas edemedin!";
		return;
	}

	scene.failReason = "";
	playSound(runtime, "sopa_vurma_sesi");
	scene.isHit = isInGreenHitZone;

	scene.impact.x = scene.chiling.x;
	scene.impact.y = scene.chiling.y;
	scene.impact.width = 110;
	scene.impact.height = 110;
	scene.impact.opacity = 1;
	scene.impactTimer = 0.24;

	if (scene.isHit) {
		const targetStick = scene.targetSticks[scene.round - 1];
		const tx = targetStick.x;
		const ty = targetStick.y;
		const dx = tx - scene.chiling.x;
		const dy = ty - scene.chiling.y;
		const flightTime = 0.55 + (dx / 1000) * 0.15;

		scene.vx = dx / flightTime;
		scene.vy = (dy - 0.5 * GRAVITY * flightTime * flightTime) / flightTime;

		scene.message.text = "TAM İSABET VURUŞ!";
		scene.message.fontColor = [1, 0.84, 0.18];
		scene.hint.text = "Çiling hedefe doğru uçuyor!";
	}
	else {
		scene.vx = 350 + 200 * scene.quality;
		scene.vy = -380 - 100 * scene.quality;
		scene.message.text = "ISKA VURUŞ!";
		scene.message.fontColor = [1, 0.45, 0.35];
		scene.hint.text = "Zamanlama kaçtı, çiling hedefe ulaşamayacak!";
	}
}

function resetRound() {
	scene.phase = "ready";
	scene.character.setAnimation("Hazir", "beginning");
	scene.phaseTime = 0;
	scene.vx = 0;
	scene.vy = 0;
	scene.quality = 0;
	scene.isHit = false;
	scene.hasCollided = false;
	scene.failReason = "";
	scene.chiling.x = scene.chilingStartX;
	scene.chiling.y = scene.chilingStartY;
	scene.chiling.angleDegrees = -8;
	scene.chiling.isVisible = true;
	scene.meter = 0;
	scene.meterMarker.isVisible = false;
	scene.roundText.text = `ATIŞ ${scene.round} / ${scene.maxRounds}`;
	scene.message.text = `${scene.round}. Atış! Çilingi kaldırmak için dokun!`;
	scene.message.fontColor = [1, 0.86, 0.33];
	scene.hint.text = "İyi zamanlama yapıp karşıdaki sopayı devir!";
}

function showWin(runtime) {
	scene.phase = "final-win";
	scene.phaseTime = 0;
	updateBgmVolume(runtime);

	scene.finalPanel = makeSprite(runtime, "ProtoPanel", "UI", 960, 555, 1150, 680);
	scene.finalPanel.opacity = 0.96;
	scene.finalPanel.colorRgb = [0.05, 0.22, 0.16];

	makeText(runtime, "BRAVO! BAŞARDIN!", 510, 260, 900, 100, 48, [1, 0.86, 0.33], "center", true);
	makeText(runtime, "3 ATIŞTA 3 SOPAYI DA DEVİRDİN!", 510, 390, 900, 75, 30, [0.45, 1, 0.60], "center", true);
	makeText(runtime, "Mükemmel zamanlama ve harika ustalık gösterdin!", 560, 485, 800, 65, 23, [0.85, 0.98, 0.90], "center", false);

	scene.resultButton = makeSprite(runtime, "ProtoButton", "UI", 750, 765, 390, 118);
	makeText(runtime, "TEKRAR OYNA", 555, 730, 390, 70, 25, [0.08, 0.22, 0.20], "center", true);

	scene.menuButton = makeSprite(runtime, "ProtoButton", "UI", 1170, 765, 390, 118);
	scene.menuButton.colorRgb = [0.68, 0.89, 0.83];
	makeText(runtime, "ANA MENÜ", 975, 730, 390, 70, 25, [0.08, 0.22, 0.20], "center", true);
}

function showFail(runtime, failReason) {
	scene.phase = "final-fail";
	scene.phaseTime = 0;
	updateBgmVolume(runtime);

	scene.finalPanel = makeSprite(runtime, "ProtoPanel", "UI", 960, 555, 1150, 680);
	scene.finalPanel.opacity = 0.96;
	scene.finalPanel.colorRgb = [0.25, 0.08, 0.08];

	makeText(runtime, "DAHA DİKKATLİ OLMALISIN!", 460, 250, 1000, 100, 42, [1, 0.45, 0.35], "center", true);
	makeText(runtime, "HAYDİ TEKRAR DENE!", 510, 375, 900, 75, 34, [1, 0.84, 0.35], "center", true);
	makeText(runtime, failReason || "Vuruş zamanlamasını tutturamadın.", 560, 480, 800, 65, 22, [0.95, 0.85, 0.85], "center", false);

	scene.resultButton = makeSprite(runtime, "ProtoButton", "UI", 750, 765, 390, 118);
	makeText(runtime, "YENİDEN DENE", 555, 730, 390, 70, 25, [0.08, 0.22, 0.20], "center", true);

	scene.menuButton = makeSprite(runtime, "ProtoButton", "UI", 1170, 765, 390, 118);
	scene.menuButton.colorRgb = [0.68, 0.89, 0.83];
	makeText(runtime, "ANA MENÜ", 975, 730, 390, 70, 25, [0.08, 0.22, 0.20], "center", true);
}

function makeSprite(runtime, objectName, layerName, x, y, width, height) {
	const instance = runtime.objects[objectName].createInstance(layerName, x, y);
	instance.width = width;
	instance.height = height;
	return instance;
}

function makeMeterMissZones(runtime, y) {
	const zoneWidth = METER_TRAVEL_WIDTH * METER_MISS_ZONE_RATIO;
	const leftZone = makeSprite(
		runtime,
		"ProtoPanel",
		"UI",
		METER_START_X + zoneWidth / 2,
		y,
		zoneWidth,
		35
	);
	const rightZone = makeSprite(
		runtime,
		"ProtoPanel",
		"UI",
		METER_START_X + METER_TRAVEL_WIDTH - zoneWidth / 2,
		y,
		zoneWidth,
		35
	);

	leftZone.colorRgb = [0.90, 0.16, 0.14];
	rightZone.colorRgb = [0.90, 0.16, 0.14];
	return [leftZone, rightZone];
}

function makeText(runtime, text, x, y, width, height, sizePt, color, align, bold) {
	const instance = runtime.objects.ProtoText.createInstance("UI", x, y);
	instance.width = width;
	instance.height = height;
	instance.text = text;
	instance.fontFace = "Arial";
	instance.sizePt = sizePt;
	instance.fontColor = color;
	instance.horizontalAlign = align;
	instance.verticalAlign = "center";
	instance.isBold = bold;
	instance.wordWrapMode = "word";
	return instance;
}

function clamp(value, min, max) {
	return Math.max(min, Math.min(max, value));
}

function getTargetBgmVolume() {
	if (scene.name === "Oyun" && scene.phase !== "final-win" && scene.phase !== "final-fail") {
		return 0.008;
	}
	return 0.04;
}

function updateBgmVolume(runtime) {
	if (audioState.bgmGainNode && runtime.objects.Audio) {
		const targetVol = audioState.isMuted ? 0 : getTargetBgmVolume();
		const audioContext = runtime.objects.Audio.audioContext;
		audioState.bgmGainNode.gain.setValueAtTime(targetVol, audioContext.currentTime);
	}
}

function startBackgroundMusic(runtime) {
	if (audioState.isPlaying || !soundBuffers.has("fon"))
		return;

	const audioObject = runtime.objects.Audio;
	if (!audioObject || !audioObject.audioContext)
		return;

	const audioContext = audioObject.audioContext;

	if (audioContext.state === "suspended") {
		audioContext.resume().catch(() => { });
	}

	try {
		const source = audioContext.createBufferSource();
		source.buffer = soundBuffers.get("fon");
		source.loop = true;

		const gainNode = audioContext.createGain();
		const vol = audioState.isMuted ? 0 : getTargetBgmVolume();
		gainNode.gain.setValueAtTime(vol, audioContext.currentTime);

		source.connect(gainNode);
		gainNode.connect(audioObject.destinationNode || audioContext.destination);

		source.start(0);

		audioState.bgmSource = source;
		audioState.bgmGainNode = gainNode;
		audioState.isPlaying = true;

		source.onended = () => {
			audioState.isPlaying = false;
			audioState.bgmSource = null;
			audioState.bgmGainNode = null;
		};
	}
	catch (error) {
		console.warn("Fon müziği başlatılamadı:", error);
	}
}

function toggleMute(runtime) {
	audioState.isMuted = !audioState.isMuted;
	updateBgmVolume(runtime);

	if (!audioState.isMuted && !audioState.isPlaying) {
		startBackgroundMusic(runtime);
	}

	if (scene.soundButton) {
		setAudioButtonFrame(scene.soundButton, audioState.isMuted ? 1 : 0);
	}
}

function toggleFullscreen() {
	if (!document.fullscreenElement) {
		document.documentElement.requestFullscreen().catch(() => { });
	}
	else {
		if (document.exitFullscreen)
			document.exitFullscreen().catch(() => { });
	}
}

function setAudioButtonFrame(instance, frameIndex) {
	if (!instance)
		return;
	if (typeof instance.setAnimationFrame === "function")
		instance.setAnimationFrame(frameIndex);
	instance.animationFrame = frameIndex;
}

function setupTopRightControls(runtime) {
	const y = 60;
	const btnWidth = 60;
	const btnHeight = 60;

	scene.topRightPanel = makeSprite(runtime, "ProtoPanel", "UI", 1765, y, 260, 78);
	scene.topRightPanel.opacity = 0.90;
	scene.topRightPanel.colorRgb = [0.10, 0.22, 0.30];

	if (runtime.objects.anaysayfa_btn) {
		scene.homeButton = makeSprite(runtime, "anaysayfa_btn", "UI", 1685, y, btnWidth, btnHeight);
	}
	else {
		scene.homeButton = makeSprite(runtime, "ProtoButton", "UI", 1685, y, btnWidth, btnHeight);
	}

	if (runtime.objects.tam_ekran_btn) {
		scene.fullscreenButton = makeSprite(runtime, "tam_ekran_btn", "UI", 1765, y, btnWidth, btnHeight);
		setAudioButtonFrame(scene.fullscreenButton, document.fullscreenElement ? 1 : 0);
	}
	else {
		scene.fullscreenButton = makeSprite(runtime, "ProtoButton", "UI", 1765, y, btnWidth, btnHeight);
	}

	if (runtime.objects.ses_ac_btn) {
		scene.soundButton = makeSprite(runtime, "ses_ac_btn", "UI", 1845, y, btnWidth, btnHeight);
		setAudioButtonFrame(scene.soundButton, audioState.isMuted ? 1 : 0);
	}
	else {
		scene.soundButton = makeSprite(runtime, "ProtoButton", "UI", 1845, y, btnWidth, btnHeight);
	}
}

function setCursorStyle(cursorType) {
	document.body.style.cursor = cursorType;
	document.documentElement.style.cursor = cursorType;
	const canvases = document.querySelectorAll("canvas");
	canvases.forEach(c => c.style.cursor = cursorType);
}

function pointerMove(runtime, event) {
	if (!runtime.layout)
		return;

	const uiLayer = runtime.layout.getLayer("UI");
	const gameLayer = runtime.layout.getLayer("Game");

	const [uiX, uiY] = uiLayer ? uiLayer.cssPxToLayer(event.clientX, event.clientY) : [event.clientX, event.clientY];
	const [gameX, gameY] = gameLayer ? gameLayer.cssPxToLayer(event.clientX, event.clientY) : [uiX, uiY];

	let isHover = false;

	// 1. Sağ Üst Kontrol Butonları (Anasayfa, Tam Ekran, Ses)
	if ((scene.soundButton && scene.soundButton.containsPoint(uiX, uiY)) ||
		(scene.homeButton && scene.homeButton.containsPoint(uiX, uiY)) ||
		(scene.fullscreenButton && scene.fullscreenButton.containsPoint(uiX, uiY))) {
		isHover = true;
	}

	// 2. Ana Menü Butonları (Oyuna Başla, Nasıl Oynanır)
	if (scene.name === "Menu") {
		if ((scene.startButton && scene.startButton.containsPoint(uiX, uiY)) ||
			(scene.howToButton && scene.howToButton.containsPoint(uiX, uiY))) {
			isHover = true;
		}
	}
	// 3. Nasıl Oynanır Ekranı Butonları
	else if (scene.name === "NasilOynanir") {
		if ((scene.howToBackButton && scene.howToBackButton.containsPoint(uiX, uiY)) ||
			(scene.howToPlayButton && scene.howToPlayButton.containsPoint(uiX, uiY))) {
			isHover = true;
		}
	}
	// 4. Oyun Ekranı (Sopa tutan çocuk, çiling, hedef sopalar ve sonuç butonları)
	else if (scene.name === "Oyun") {
		if (scene.character && scene.character.containsPoint(gameX, gameY)) {
			isHover = true;
		}
		else if (scene.chiling && scene.chiling.containsPoint(gameX, gameY)) {
			isHover = true;
		}
		else if (scene.targetSticks && scene.targetSticks.some(t => t.sprite && t.sprite.containsPoint(gameX, gameY))) {
			isHover = true;
		}
		else if (scene.phase === "final-win" || scene.phase === "final-fail") {
			if ((scene.resultButton && scene.resultButton.containsPoint(uiX, uiY)) ||
				(scene.menuButton && scene.menuButton.containsPoint(uiX, uiY))) {
				isHover = true;
			}
		}
	}

	setCursorStyle(isHover ? "pointer" : "default");
}

async function preloadSound(runtime, soundName) {
	try {
		const audioObject = runtime.objects.Audio;
		const mediaUrl = await runtime.assets.getMediaFileUrl(`${soundName}.webm`);
		const arrayBuffer = await runtime.assets.fetchArrayBuffer(mediaUrl);
		const audioBuffer = await audioObject.audioContext.decodeAudioData(arrayBuffer);
		soundBuffers.set(soundName, audioBuffer);
	}
	catch (error) {
		console.warn(`Ses ön yüklenemedi: ${soundName}`, error);
	}
}

function playSound(runtime, soundName) {
	if (audioState.isMuted)
		return;

	const audioBuffer = soundBuffers.get(soundName);
	if (!audioBuffer)
		return;

	const audioObject = runtime.objects.Audio;
	const audioContext = audioObject.audioContext;

	const startPlayback = () => {
		const source = audioContext.createBufferSource();
		source.buffer = audioBuffer;
		source.connect(audioObject.destinationNode || audioContext.destination);
		source.start();
	};

	if (audioContext.state === "suspended")
		audioContext.resume().then(startPlayback).catch(() => { });
	else
		startPlayback();
}

function unlockAudio(runtime) {
	const audioObject = runtime.objects.Audio;
	if (audioObject && audioObject.audioContext) {
		const audioContext = audioObject.audioContext;
		if (audioContext.state === "suspended") {
			audioContext.resume().then(() => {
				startBackgroundMusic(runtime);
			}).catch(() => { });
		}
		else {
			startBackgroundMusic(runtime);
		}
	}
}
