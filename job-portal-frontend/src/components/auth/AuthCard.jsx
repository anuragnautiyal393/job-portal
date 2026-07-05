const AuthCard = ({ title, subtitle, children }) => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl dark:bg-slate-900">
        {title && (
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            {title}
          </h1>
        )}

        {subtitle && (
          <p className="mt-2 mb-6 text-sm text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        )}

        {children}
      </div>
    </div>
  );
};

export default AuthCard;