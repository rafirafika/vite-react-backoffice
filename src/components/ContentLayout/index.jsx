import { Container, Stack, Typography, Breadcrumbs, Box } from '@mui/material';
import { getDecryptMenu, snakeToSpasiUpperCase } from '@/utils/function';
import { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import MotionY from '@/components/MotionY';
import PropTypes from 'prop-types';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

function ContentLayout(props) {
  const { children, showBreadCrumb = true, otherBreadCrumb = [], defaultTitle = '' } = props;
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [breadcrumb, setBreadcrumb] = useState([]);
  const [title, setTitle] = useState('');

  const getPrefixTitle = (moduleArr) => {
    const module = moduleArr.filter((item) => ['show', 'edit', 'create'].includes(item));
    if (!module.length) return '';

    switch (module[0]) {
      case 'show':
        return 'Detail';
      case 'edit':
        return 'Edit';
      case 'create':
        return 'Create';
    }
  };
  useEffect(() => {
    let title = defaultTitle;
    const breadcrumb = [];

    const menu = getDecryptMenu();

    const splitPath = pathname.split('/').filter(Boolean);
    if (!splitPath?.length || !menu?.length) {
      setTitle(title);
      return;
    }

    title = getPrefixTitle(splitPath);

    for (const [index, path] of splitPath.entries()) {
      if (index >= 2) break;

      const isMatched = menu?.find((item) => item.path.includes(path)) ?? null;
      if (isMatched?.path) {
        const parentMenu = menu?.find((item) => item.code === isMatched.parentCode) ?? null;
        if (parentMenu?.code) {
          breadcrumb.push(
            <Typography variant="subtitle1" key={parentMenu.code}>
              {parentMenu.name}
            </Typography>
          );
        }

        title += ` ${isMatched.name}`;
        breadcrumb.push(
          <Link key="list" to={isMatched.path}>
            {isMatched.name}
          </Link>
        );
      } else {
        let label = t(path);
        if (path.includes('_')) {
          label = snakeToSpasiUpperCase(path);
        }
        breadcrumb.push(
          <Typography key={path} variant="subtitle1">
            {label}
          </Typography>
        );
      }
    }
    setTitle(title);
    setBreadcrumb(breadcrumb);
  }, [pathname]);

  return (
    <Container maxWidth={false} sx={{ mt: { xs: '1.5rem', lg: '1rem' } }}>
      <MotionY>
        <Stack gap={'8px'}>
          <Typography variant="h5" sx={{ fontWeight: '500', color: '#07070C' }}>
            {title}
          </Typography>
          {showBreadCrumb && (
            <Breadcrumbs
              separator={<NavigateNextIcon fontSize="small" />}
              aria-label="breadcrumb"
              sx={{ margin: '0px 3px' }}
            >
              {[...breadcrumb, ...otherBreadCrumb]}
            </Breadcrumbs>
          )}
        </Stack>
        <Box mt={'1rem'} mb={'1rem'}>
          {children}
        </Box>
      </MotionY>
    </Container>
  );
}
ContentLayout.propTypes = {
  children: PropTypes.any,
  showBreadCrumb: PropTypes.bool,
  defaultTitle: PropTypes.string,
  otherBreadCrumb: PropTypes.array,
};
export default ContentLayout;
