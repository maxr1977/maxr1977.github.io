export const de = {
  navigation: {
    label: 'Hauptnavigation',
    mobileLabel: 'Mobile Hauptnavigation',
    brandLabel: 'Maksym Rechyn – Startseite',
    brandSubtitle: 'Digital & Creative',
    skip: 'Zum Inhalt springen',
    contact: 'Kontakt',
    openMenu: 'Menü öffnen',
    closeMenu: 'Menü schließen',
    items: [
      { label: 'Arbeitsweise', to: '/#ausgewaehlte-projekte', section: 'ausgewaehlte-projekte' },
      { label: 'Überblick & Skills', to: '/#kompetenzen', section: 'kompetenzen' },
      { label: 'Über mich', to: '/#profil', section: 'profil' },
      { label: 'Projekte', to: '/projekte' },
      { label: 'Kontakt', to: '/#kontakt', section: 'kontakt' }
    ]
  },
  hero: {
    availability: 'Offen für neue berufliche Möglichkeiten',
    eyebrow: 'Maksym Rechyn / Digital & Creative',
    title: 'Technologie',
    titleConnector: 'trifft',
    titleAccent: 'Kreativität.',
    primaryRole: 'Junior Web Developer',
    otherRoles: 'IT-Support · Photo & AI Media',
    description:
      'Technisches Denken, moderne Webentwicklung und langjährige Erfahrung in der Bildbearbeitung. Ich suche eine Junior-Position oder ein Praktikum in der Region Speyer, Mannheim und Ludwigshafen.',
    personalNote:
      'An der Fotografie liebe ich, wie viel ein kleines Detail verändern kann. Diese Freude am genauen Hinsehen begleitet mich auch beim Programmieren.',
    metadata:
      'Maksym Rechyn in Speyer: Junior Web Developer mit Weiterbildung in React, Node.js und TypeScript sowie Erfahrung in Fotografie und Bildbearbeitung.',
    primaryAction: 'Kompetenzen entdecken',
    secondaryAction: 'Kontaktinformationen',
    location: 'Speyer, Rheinland-Pfalz',
    region: 'Speyer · Mannheim · Ludwigshafen',
    scroll: 'Zur Arbeitsweise',
    signature: 'Technik. Struktur. Gestaltung.',
    portraitAlt:
      'Porträt von Maksym Rechyn mit verschränkten Armen vor dunkelblauem Hintergrund'
  },
  proof: {
    label: 'Mein Profil in Kürze',
    items: [
      { title: 'Web-Development-Zertifikat', detail: '2025' },
      { title: 'React / Node.js', detail: 'Schwerpunkte der Weiterbildung' },
      { title: 'Photoshop', detail: 'Berufliche Praxis · 2006–2016' }
    ]
  },
  intro: {
    number: '04',
    label: 'Über mich',
    kicker: 'Drei Perspektiven. Ein Denkansatz.',
    title: 'Technisch denken.',
    titleAccent: 'Mit Gefühl fürs Detail.',
    paragraphs: [
      'Mein beruflicher Weg begann mit einem Ingenieurstudium. Später arbeitete ich selbstständig in Fotografie und Computergrafik. In Deutschland habe ich mich gezielt in moderner Webentwicklung weitergebildet.',
      'Heute möchte ich meine Kenntnisse als Junior Web Developer in einem Team einsetzen. Analytisches Denken und die sorgfältige Arbeit mit digitalen Bildern prägen meinen Blick auf technische und gestalterische Aufgaben.'
    ],
    tags: [
      'Ingenieurstudium',
      'Web Development · Weiterbildung 2025',
      'Fotografie & Photoshop'
    ]
  },
  specializations: {
    number: '03',
    label: 'Überblick & Skills',
    aside: 'Technik, Struktur und Gestaltung',
    title: 'Vielseitig im',
    titleAccent: 'Digitalen.',
    description:
      'Webentwicklung ist mein beruflicher Schwerpunkt. Technisches Verständnis und kreative Erfahrung ergänzen ihn.',
    link: 'Zum Projektbereich',
    items: [
      {
        id: 'web',
        number: '01',
        category: 'Schwerpunkt',
        title: ['Web', 'Development'],
        icon: 'code',
        description:
          'React, JavaScript, TypeScript und Node.js aus meiner Weiterbildung. Im Praktikum habe ich in einem Team an einem Sales-App-MVP und der Logik der Benutzerautorisierung mitgearbeitet.',
        tags: ['React', 'TypeScript', 'Node.js'],
        linkLabel: 'Projektbereich Web Development öffnen'
      },
      {
        id: 'it',
        number: '02',
        category: 'Technik',
        title: ['IT & technischer', 'Support'],
        icon: 'server',
        description:
          'Grundlagen in Linux, Docker, Datenbanken und Git aus der Weiterbildung. Dazu kommt praktische Erfahrung mit der Wartung von Druck- und Kopiersystemen.',
        tags: ['Linux', 'Docker', 'Git'],
        linkLabel: 'Projektbereich IT & Support öffnen'
      },
      {
        id: 'creative',
        number: '03',
        category: 'Bild & Medien',
        title: ['Photography', '& AI Media'],
        icon: 'sparkle',
        description:
          'Langjährige Praxis in Fotografie, Retusche und Adobe Photoshop. Heute erweitere ich die klassische Bildbearbeitung um KI-gestützte Workflows für Bild und Video.',
        tags: ['Photoshop', 'Retusche', 'KI-Workflows'],
        linkLabel: 'Projektbereich Photography & AI Media öffnen'
      }
    ]
  },
  selectedProjects: {
    number: '02',
    label: 'Arbeitsweise',
    title: 'Vier Perspektiven auf digitale Arbeit.',
    description:
      'Von der Webanwendung über die Systemdiagnose bis zur Restaurierung und Animation eines historischen Fotos.',
    all: 'Alle Projekte ansehen',
    chapters: {
      web: {
        title: 'Web Development',
        description: 'StudioFlow ist eine React- und TypeScript-Demo für Fotostudios. Ein Dashboard bündelt Kunden und Fotoaufträge mit fiktiven Daten.',
        imageAlt: 'StudioFlow-Dashboard mit Titel, Auftragskennzahlen und den ersten Demo-Aufträgen.'
      },
      it: {
        title: 'IT-Administration & Support',
        description: 'Im IT Support Lab dokumentiere ich die Diagnose unter Windows und Linux sowie die geprüfte Sicherung und Wiederherstellung von Testdateien.'
      },
      photo: {
        title: 'Photo AI',
        description: 'Ein historisches Paarporträt im Vergleich: der originale Scan und die KI-gestützte Restaurierung. Rekonstruierte Details sind historisch nicht verifiziert.',
        comparison: 'Paarporträt im Vergleich: Originalscan und KI-Restaurierung'
      },
      video: {
        title: 'Video AI',
        description: 'Eine kurze KI-Animation des restaurierten Paarporträts. Die Bewegung ist eine gestalterische Interpretation der historischen Aufnahme.',
        link: 'Ausgangsfoto ansehen',
        mediaLabel: 'Stumme KI-Animation des restaurierten Paarporträts',
        stripLabel: 'Montagestreifen mit Einzelbildern der Animation',
        progressLabel: 'Wiedergabefortschritt',
        play: 'Video abspielen',
        pause: 'Video pausieren'
      }
    },
    studioFlow: {
      category: 'Webentwicklung',
      title: 'StudioFlow',
      description: 'Eine React- und TypeScript-Demo für Fotostudios mit Dashboard, Auftrags- und Kundenverwaltung. Alle gezeigten Daten sind fiktiv.',
      imageAlt: 'Frontalansicht eines Laptops in einem Fotostudio',
      illustrationAlt: 'Illustrierte StudioFlow-Ansicht mit Shooting-Kalender, Fotoauftrag und Studiovorschau'
    },
    itSupportLab: {
      category: 'IT & technischer Support',
      title: 'IT Support Lab',
      description: 'Unter Windows und Linux wurden Testdateien gesichert und wiederhergestellt. Die Sicherung wurde mit SHA-256 geprüft, die Wiederherstellung unabhängig bestätigt.',
      imageAlt: 'Illustration eines Mini-PCs mit Gehäuse, Hauptplatine und markiertem Laufwerk für die Datensicherung',
      backup: 'Datensicherung',
      verification: 'SHA-256 · Wiederherstellung'
    }
  },
  motion: {
    label: 'Motion Design · 60 Sekunden',
    title: 'Mein Portfolio in Bewegung',
    description: 'Eine Kamerafahrt über meinen digitalen Arbeitstisch verbindet Fotografie, Webentwicklung und IT-Support. Den Film habe ich mit React, Remotion und Unterstützung von GPT 6.3 Astra erstellt.',
    link: 'Zur Entstehung des Films'
  },
  contact: {
    number: '05',
    label: 'Kontakt',
    kicker: 'Der nächste berufliche Schritt',
    title: 'Lassen Sie uns',
    titleAccent: 'ins Gespräch kommen.',
    description:
      'Ich suche eine Festanstellung mit Einstieg in die Webentwicklung. Auch passende Aufgaben im IT-Support oder in der digitalen Medienproduktion sowie ein Praktikum kommen infrage. Ich freue mich über den Austausch mit Unternehmen und Teams.',
    panelLabel: 'Region & Möglichkeiten',
    locationLabel: 'Standort',
    location: 'Speyer, Rheinland-Pfalz',
    regionLabel: 'Region',
    region: 'Speyer · Mannheim · Ludwigshafen',
    opportunityLabel: 'Gesucht',
    opportunity: 'Festanstellung oder Praktikum',
    email: 'E-Mail schreiben',
    links: 'Direkter Kontakt & Profile',
    linkedin: 'LinkedIn',
    github: 'GitHub',
    newTab: 'öffnet einen neuen Tab'
  },
  footer: {
    legalLabel: 'Rechtliche Informationen',
    impressum: 'Impressum',
    privacy: 'Datenschutzerklärung',
    legalPending: 'GitHub Pages: Datenschutzprüfung vor Veröffentlichung.',
    backTop: 'Nach oben',
    copyright: 'Maksym Rechyn'
  },
  projects: {
    title: 'Projekte',
    eyebrow: 'Arbeitsproben',
    description:
      'Arbeitsproben aus Webentwicklung, IT-Support und digitaler Gestaltung.',
    context: 'Ausgewählter Bereich',
    empty: 'Keine Projekte verfügbar.',
    back: 'Kompetenzen ansehen'
  },
  legal: {
    eyebrow: 'In Vorbereitung',
    impressum: {
      title: 'Impressum',
      description:
        'Die Angaben für das Impressum werden vor der Veröffentlichung geprüft und ergänzt.'
    },
    privacy: {
      title: 'Datenschutz',
      description:
        'Die Datenschutzerklärung wird vor der Veröffentlichung auf das Hosting und die tatsächlich eingesetzten Dienste abgestimmt.'
    },
    notice:
      'Diese Seite ist ein Entwicklungsstand und noch kein freigegebener Rechtstext.'
  },
  notFound: {
    title: 'Seite nicht gefunden',
    eyebrow: '404',
    description:
      'Unter dieser Adresse ist keine Seite verfügbar. Bitte überprüfen Sie den Link oder kehren Sie zur Startseite zurück.',
    homeLink: 'Zur Startseite'
  }
} as const
