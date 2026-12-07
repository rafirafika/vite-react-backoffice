import { c_datetime, c_date } from '@/utils/function';
import {
  Card,
  Grid,
  Chip,
  Table,
  Divider,
  TableRow,
  TableCell,
  TableHead,
  TableBody,
  Typography,
  CardContent,
  TableContainer,
} from '@mui/material';
import i18next from '@/locales';

export const generateSectQuestion = (detail) => {
  const uniqueSections = [
    ...new Map(
      (detail?.questions ?? []).map((item) => [
        `${item.section}|${item.sectionLabel}`,
        { cd: item.section, name: item.sectionLabel, questions: [] },
      ])
    ).values(),
  ];
  const questionBySection = {};
  for (const item of detail?.questions ?? []) {
    if (!questionBySection[item.section]) {
      questionBySection[item.section] = [];
    }
    questionBySection[item.section].push(item);
  }
  for (const item of uniqueSections) {
    item.questions = questionBySection[item.cd] ?? [];
  }
  return uniqueSections;
};

export const dataColumn = (detail) => {
  return [
    { label: i18next.t('code'), value: detail?.code },
    { label: i18next.t('name'), value: detail?.name },
    { label: i18next.t('startFrom'), value: c_date(detail?.startFrom) },
    { label: i18next.t('endDate'), value: c_date(detail?.endDate) },
    {
      label: i18next.t('status'),
      value: (
        <Chip
          color={detail?.status ? 'success' : ''}
          label={detail?.status ? i18next.t('active') : i18next.t('inactive')}
          size="small"
        />
      ),
    },
  ];
};

export const dataDateBy = (detail, showCreateInfo = true, showUpdateInfo = true) => {
  const mainData = [
    ...(showCreateInfo
      ? [
          { label: i18next.t('createdBy'), value: detail?.createdBy },
          {
            label: i18next.t('createdDate'),
            value: c_datetime(detail?.createdDate),
          },
        ]
      : []),
    ...(showUpdateInfo
      ? [
          { label: i18next.t('updatedBy'), value: detail?.updatedBy },
          {
            label: i18next.t('updatedDate'),
            value: c_datetime(detail?.lastUpdated),
            showLine: false,
          },
        ]
      : []),
  ];
  return mainData;
};

export const renderQuestions = (data) => {
  if (!data.questions.length) {
    return (
      <Typography variant="overline">
        <b>{i18next.t('empty')}</b>
      </Typography>
    );
  }
  return data?.questions?.map((quest, index) => (
    <Card
      variant="outlined"
      sx={{ mt: '0.5rem', borderRadius: 0 }}
      key={quest.text}
      data-testid="card-questions"
    >
      <CardContent sx={{ padding: '1rem !important' }}>
        <Grid container columnSpacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 3, md: 3, lg: 3 }}>
            <Typography variant="subtitle1" fontWeight={500}>
              {`${i18next.t('question')} ${index + 1}`}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 9, md: 9, lg: 9 }} data-testid={`text-question`}>
            {quest.text || '-'}
          </Grid>
          <Grid size={12}>
            <Divider sx={{ marginTop: '0.75rem', borderColor: 'rgb(239, 239, 239)' }} />
          </Grid>
        </Grid>
        <TableContainer>
          <Table
            sx={(theme) => ({
              '& .MuiTableCell-root': {
                padding: '0.75rem',
              },
              '& .MuiTableCell-head': {
                fontSize: '1rem',
                fontWeight: 600,
                borderBottom: `2px dotted ${theme.palette.primary.main}`,
              },
            })}
          >
            <TableHead>
              <TableRow>
                <TableCell>{i18next.t('answer')}</TableCell>
                <TableCell width={100} align="center">
                  {i18next.t('score')}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {quest?.options?.map((row) => (
                <TableRow key={row.text} data-testid="row-options">
                  <TableCell>{row.text}</TableCell>
                  <TableCell align="center">{row.score}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  ));
};
