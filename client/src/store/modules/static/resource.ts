export const fields = [
  { val: '', text: 'All fields', group: 'default' },
  { val: 'time', text: 'Time period', group: 'default' },
  { val: 'location', text: 'Place', group: 'default' },
  { val: 'title', text: 'Title', group: 'default' },

  // subject
  { val: 'aatSubjects', text: 'Getty AAT Subject', group: 'subject' },
];

export const types = {
  1: 'excavation',
  2: 'event',
  3: 'site',
  4: 'scientific',
  5: 'artefact',
  6: 'burial',
  7: 'dating',
  8: 'survey',
  9: 'remote',
  10: 'structure',
  11: 'maritime',
  12: 'inscription',
};

export const objectTypes = {
  '3dhop': 'https://vcg.isti.cnr.it/varie/remote/viewer.html?model=',
  'iframe': null,
  'periscope': null,
};

export const validFromPaths = [
  { path: '/search', title: 'search results' },
  { path: '/publisher', title: 'publisher' },
  { path: '/browse/where', title: 'browse where' },
  { path: '/browse/when', title: 'browse when' },
  { path: '/browse/what', title: 'browse what' },
];

export const typesTemporary = {
  'Artefact': 'artefact',
  'Building survey': 'buildingsurvey',
  'Burial': 'burial',
  'Coin': 'coin',
  'Dating': 'dating',
  'Fieldwork': 'fieldwork',
  'Fieldwork archive': 'fieldworkarchive',
  'Fieldwork report': 'fieldworkreport',
  'Inscription': 'inscription',
  'Maritime': 'maritime',
  'Remote': 'remote', // to be added to data..
  'Rock Art': 'rockart',
  'Scientific analysis': 'scientificanalysis',
  'Site/monument': 'sitemonument',
  'E-Publication': 'epublication',
  'Thematic Survey (http://purl.org/heritagedata/schemes/agl_et/concepts/147326)': 'thematicsurvey', // naming to be fixed..
};

export const thematicals = [
  { val: '', text: 'Subject & Time period', group: 'default' },
  { val: 'title', text: 'Title', group: 'default' },
  { val: 'location', text: 'Location', group: 'default' },
  { val: 'subject', text: 'Subject', group: 'default' },
  { val: 'temporal', text: 'Time period', group: 'default' },
];

export const ctsCertified = [
  'Archaeology Data Service',
  'Data Archiving and Networked Services (DANS)',
  'Swedish National Data Service',
  'Historic Environment Scotland ',
  'Austrian Academy of Sciences (OeAW)',
];
