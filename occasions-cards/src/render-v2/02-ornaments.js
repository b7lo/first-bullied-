	async function loadFont(family) {
		const fontKey = '60px ' + family;
		if (!requestedFonts.has(fontKey)) {
			const request = document.fonts.load(fontKey, 'دعوة زفاف').then((faces) => {
				if (!faces.length) throw new Error('Card font could not be loaded.');
			}).catch((error) => {
				requestedFonts.delete(fontKey);
				throw error;
			});
			requestedFonts.set(fontKey, request);
		}
		await requestedFonts.get(fontKey);
	}

	const ornamentPaths = cards.ornaments = window.wajhatOrnaments = Object.freeze({
 "lotus": [
  "لوتس",
  "M0 31Q-35 4 0-40Q35 4 0 31ZM0 31Q-37 28-39-17Q-21-11-15 0M0 31Q37 28 39-17Q21-11 15 0M-42 7Q-43 38 0 34Q43 38 42 7"
 ],
 "butterfly": [
  "فراشة",
  "M0-6C-42-55-58-22-23 1C-49 26-10 47 0 9C10 47 49 26 23 1C58-22 42-55 0-6ZM0 9V-6M0-6Q-2-19-10-21M0-6Q2-19 10-21M-29-17L0 6L29-17"
 ],
 "palm": [
  "نخلة",
  "M-4 43Q4 6 0-15Q9 7 5 43ZM0-15Q-37-29-44 6Q-26-13 0-15Q37-29 44 6Q26-13 0-15ZM0-15Q-16-41-37-28Q-17-30 0-15Q16-41 37-28Q17-30 0-15ZM0-15Q-12-36 1-46Q12-31 0-15M0-15Q-26-11-24 18Q-17-4 0-15Q26-11 24 18Q17-4 0-15"
 ],
 "rings": [
  "خاتمان",
  "M9 6A26 26 0 1 1-43 6A26 26 0 1 1 9 6ZM43 6A26 26 0 1 1-9 6A26 26 0 1 1 43 6ZM16-20L4-33L10-39H23L29-33ZM4-33H29M11-33L16-20L22-33"
 ],
 "bow": [
  "فيونكة",
  "M-7-5Q-49-47-42-3Q-42 24-7 4M7-5Q49-47 42-3Q42 24 7 4M-7-6H7V7H-7ZM-6 6Q-10 22-30 32L-16 31L-14 42Q-4 29 0 7Q4 29 14 42L16 31L30 32Q10 22 6 6M-27-8L-7 0M27-8L7 0"
 ],
 "crown": [
  "تاج",
  "M-33 19L-42-20L-18 0L0-32L18 0L42-20L33 19ZM-32 27H32M-6 4L0-5L6 4L0 13Z"
 ],
 "moonstar": [
  "هلال",
  "M9-40A41 41 0 1 0 40 13A35 35 0 0 1 9-40ZM27-34L30-24L41-21L30-17L27-7L23-17L13-21L23-24Z"
 ],
 "lantern": [
  "فانوس",
  "M0-46V-36Q-22-26-23-17H23Q22-26 0-36M-26-12H26L16 22H-16ZM-10-12L-6 22M10-12L6 22M-19 28H19L0 37ZM0 37V46"
 ],
 "rosette": [
  "نجمة ثمانية",
  "M0-46L13-31H32V-13L46 0L32 13V31H13L0 46L-13 31H-32V13L-46 0L-32-13V-31H-13ZM0-31L31 0L0 31L-31 0ZM-22-22H22V22H-22ZM0-10L10 0L0 10L-10 0Z"
 ],
 "cap": [
  "قبعة تخرج",
  "M-46-10L0-31L46-10L0 11ZM-27 0V19Q0 37 27 19V0M0-10L37-5V18L33 25H41L37 18"
 ],
 "balloons": [
  "بالونات",
  "M-12 12C-52-9-40-42-15-36C10-29 7-9-12 12ZM-12 12Q-3 21-6 44M4-23C37-52 52-6 19 14Q5 8 3-2M19 14Q6 23 3 43"
 ],
 "gift": [
  "هدية",
  "M-37-13H37V0H-37ZM-31 0V34H31V0M-6-13V34M6-13V34M0-13C-35-13-33-48-12-34Q-4-29 0-13C35-13 33-48 12-34Q4-29 0-13"
 ]
});
	let lastPortrait;
