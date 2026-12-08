import { useApp } from '../../hooks/useApp';

function Footer() {
  const { appConfig } = useApp();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <span>
        &copy; {currentYear} {appConfig.appName} &mdash; {appConfig.appSubtitle}
      </span>
    </footer>
  );
}

export default Footer;
