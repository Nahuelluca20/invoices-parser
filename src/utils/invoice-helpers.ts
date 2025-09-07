export const toDate = (s?: string | null): Date | null => {
	if (!s) return null;
	const t = s.trim();
	if (/^\d{4}-\d{2}-\d{2}/.test(t)) {
		const d = new Date(t);
		return Number.isNaN(d.getTime()) ? null : d;
	}
	if (/^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(t)) {
		const [dd, mm, yy] = t.split("/");
		const yyyy =
			yy.length === 2 ? (Number(yy) >= 70 ? `19${yy}` : `20${yy}`) : yy;
		const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
		return Number.isNaN(d.getTime()) ? null : d;
	}
	return null;
};

export const normalizeTaxId = (v?: string | null) =>
	v ? v.replace(/\D/g, "") : null;
