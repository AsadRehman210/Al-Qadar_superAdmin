import { useTranslation } from "react-i18next";
import { FiBook, FiAward, FiCode, FiMapPin, FiHash, FiCalendar } from "react-icons/fi";

const QualificationTab = ({ data }) => {
  const { t } = useTranslation();

  const educationList = Array.isArray(data?.education)
    ? data.education.filter((e) => e?.degree_name || e?.institute_university)
    : data?.education
      ? [{ degree_name: data.education, institute_university: "", field_major: "", percentage_cgpa: "" }]
      : [];

  const certificateList = Array.isArray(data?.certificates)
    ? data.certificates.filter((c) => c?.certificate_name || c?.issuing_organization)
    : data?.certifications
      ? data.certifications.split(",").map((c) => ({ certificate_name: c.trim(), issuing_organization: "" }))
      : [];

  const skillList = Array.isArray(data?.skills)
    ? data.skills.filter((s) => s?.skill_name)
    : data?.skills
      ? data.skills.split(",").map((s) => ({ skill_name: s.trim(), proficiency_level: "", skill_type: "" }))
      : [];

  const CardWrapper = ({ children, className = "" }) => (
    <div className={`relative overflow-hidden rounded-2xl border border-slate-200 dark:border-white/20 bg-white dark:bg-white/5 p-6 shadow-sm hover:shadow-md transition-shadow ${className}`}>
      {children}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Education */}
      <CardWrapper>
        <div className="absolute top-0 right-0 w-36 h-36 rounded-full bg-teal-500/20 dark:bg-teal-500/30 translate-x-1/4 -translate-y-1/4" />
        <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-teal-500/15 dark:bg-teal-500/25 translate-x-1/4 translate-y-1/4" />
        <h3 className="relative flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white mb-4">
          <span className="p-2 rounded-xl bg-teal-500/10 dark:bg-teal-500/20">
            <FiBook className="h-5 w-5 text-teal-600 dark:text-teal-400" />
          </span>
          {t("employees:education")}
        </h3>
        <div className="relative space-y-4">
          {educationList.length > 0 ? (
            educationList.map((edu, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-50/80 dark:bg-white/5 border border-slate-100 dark:border-white/10 hover:border-teal-500/20 transition-all"
              >
                <p className="font-semibold text-slate-900 dark:text-white">
                  {edu.degree_name || "-"} {edu.field_major && `in ${edu.field_major}`}
                </p>
                <p className="text-sm text-slate-600 dark:text-white/80 mt-1">
                  {edu.institute_university || ""} {edu.board_university && `• ${edu.board_university}`}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-500 dark:text-white/60">
                  {edu.country_city && (
                    <span className="flex items-center gap-1">
                      <FiMapPin className="h-3.5 w-3.5" /> {edu.country_city}
                    </span>
                  )}
                  {edu.end_date && (
                    <span className="flex items-center gap-1">
                      <FiCalendar className="h-3.5 w-3.5" /> {edu.end_date}
                    </span>
                  )}
                  {edu.percentage_cgpa && <span>{edu.percentage_cgpa}</span>}
                </div>
              </div>
            ))
          ) : (
            <p className="text-slate-500 dark:text-white/60 py-4">-</p>
          )}
        </div>
      </CardWrapper>

      {/* Certifications */}
      <CardWrapper>
        <div className="absolute top-0 left-0 w-36 h-36 rounded-full bg-emerald-500/20 dark:bg-emerald-500/30 -translate-x-1/4 -translate-y-1/4" />
        <div className="absolute bottom-0 right-0 w-32 h-32 rounded-full bg-emerald-500/15 dark:bg-emerald-500/25 translate-x-1/4 translate-y-1/4" />
        <h3 className="relative flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white mb-4">
          <span className="p-2 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20">
            <FiAward className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </span>
          {t("employees:certifications")}
        </h3>
        <div className="relative space-y-3">
          {certificateList.length > 0 ? (
            certificateList.map((cert, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-3 rounded-xl bg-slate-50/80 dark:bg-white/5 border border-transparent hover:border-emerald-500/20 hover:bg-emerald-50/20 dark:hover:bg-emerald-500/5 transition-all"
              >
                <FiAward className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-900 dark:text-white">{cert.certificate_name || "-"}</p>
                  {cert.issuing_organization && (
                    <p className="text-xs text-slate-500 dark:text-white/60">{cert.issuing_organization}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-400 dark:text-white/40">
                    {cert.certificate_id && (
                      <span className="flex items-center gap-1">
                        <FiHash className="h-3.5 w-3.5" /> {cert.certificate_id}
                      </span>
                    )}
                    {cert.issue_date && (
                      <span className="flex items-center gap-1">
                        <FiCalendar className="h-3.5 w-3.5" /> {t("employees:issue_date")}: {cert.issue_date}
                      </span>
                    )}
                    <span>
                      {cert.no_expiry
                        ? t("employees:no_expiry")
                        : cert.expiry_date
                          ? `${t("employees:expiry_date")}: ${cert.expiry_date}`
                          : null}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-slate-500 dark:text-white/60 py-4">-</p>
          )}
        </div>
      </CardWrapper>

      {/* Skills */}
      <CardWrapper>
        <div className="absolute top-0 right-0 w-36 h-36 rounded-full bg-cyan-500/20 dark:bg-cyan-500/30 translate-x-1/4 -translate-y-1/4" />
        <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-cyan-500/15 dark:bg-cyan-500/25 translate-x-1/4 translate-y-1/4" />
        <h3 className="relative flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white mb-4">
          <span className="p-2 rounded-xl bg-cyan-500/10 dark:bg-cyan-500/20">
            <FiCode className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
          </span>
          {t("employees:skills")}
        </h3>
        <div className="relative flex flex-wrap gap-3">
          {skillList.length > 0 ? (
            skillList.map((skill, idx) => (
              <div
                key={idx}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 hover:border-cyan-500/20 hover:bg-cyan-50/30 dark:hover:bg-cyan-500/5 transition-all"
              >
                <FiCode className="h-4 w-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                <span className="font-medium text-slate-900 dark:text-white">{skill.skill_name || "-"}</span>
                {skill.proficiency_level && (
                  <span className="text-xs px-2 py-0.5 rounded-lg bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 capitalize">
                    {skill.proficiency_level}
                  </span>
                )}
                {skill.skill_type && (
                  <span className="text-xs px-2 py-0.5 rounded-lg bg-slate-500/10 text-slate-600 dark:text-white/60 capitalize">
                    {skill.skill_type.replace("_", " ")}
                  </span>
                )}
                {skill.years_experience && (
                  <span className="text-xs text-slate-400 dark:text-white/40">
                    {skill.years_experience} {t("employees:years_experience")}
                  </span>
                )}
              </div>
            ))
          ) : (
            <p className="text-slate-500 dark:text-white/60 py-4">-</p>
          )}
        </div>
      </CardWrapper>
    </div>
  );
};

export default QualificationTab;
