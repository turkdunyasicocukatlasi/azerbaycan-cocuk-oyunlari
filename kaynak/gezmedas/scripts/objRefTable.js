const C3 = self.C3;
self.C3_GetObjectRefTable = function () {
	return [
		C3.Plugins.Sprite,
		C3.Plugins.Touch,
		C3.Plugins.Text,
		C3.Plugins.Mouse
	];
};
self.C3_JsPropNameTable = [
	{tasFirlat: 0},
	{Touch: 0},
	{bg_oyun: 0},
	{solel2: 0},
	{bg_kapak: 0},
	{sagEl: 0},
	{oyunAlani: 0},
	{tas1: 0},
	{btn_basla: 0},
	{skore: 0},
	{score: 0},
	{btn_anasayfa: 0},
	{btn_info: 0},
	{btn_ses: 0},
	{puan: 0},
	{sure: 0},
	{bolum: 0},
	{btn_tekrarOyna: 0},
	{btn_topla: 0},
	{bg_final: 0},
	{solEl: 0},
	{btn_firlat: 0},
	{tas2: 0},
	{tas3: 0},
	{tas4: 0},
	{tas5: 0},
	{Mouse: 0}
];

self.InstanceType = {
	tasFirlat: class extends self.ISpriteInstance {},
	Touch: class extends self.IInstance {},
	bg_oyun: class extends self.ISpriteInstance {},
	solel2: class extends self.ISpriteInstance {},
	bg_kapak: class extends self.ISpriteInstance {},
	sagEl: class extends self.ISpriteInstance {},
	oyunAlani: class extends self.ISpriteInstance {},
	tas1: class extends self.ISpriteInstance {},
	btn_basla: class extends self.ISpriteInstance {},
	skore: class extends self.ISpriteInstance {},
	score: class extends self.ISpriteInstance {},
	btn_anasayfa: class extends self.ISpriteInstance {},
	btn_info: class extends self.ISpriteInstance {},
	btn_ses: class extends self.ISpriteInstance {},
	puan: class extends self.ITextInstance {},
	sure: class extends self.ITextInstance {},
	bolum: class extends self.ITextInstance {},
	btn_tekrarOyna: class extends self.ISpriteInstance {},
	btn_topla: class extends self.ISpriteInstance {},
	bg_final: class extends self.ISpriteInstance {},
	solEl: class extends self.ISpriteInstance {},
	btn_firlat: class extends self.ISpriteInstance {},
	tas2: class extends self.ISpriteInstance {},
	tas3: class extends self.ISpriteInstance {},
	tas4: class extends self.ISpriteInstance {},
	tas5: class extends self.ISpriteInstance {},
	Mouse: class extends self.IInstance {}
}