export type CloudflareNotice = {
  title: string
  updated: string
  controller: {
    title: string
    address: readonly string[]
    email: { label: string; text: string; url: string }
  }
  sections: readonly {
    id: string
    title: string
    paragraphs: readonly string[]
  }[]
  sources: {
    title: string
    links: readonly { label: string; url: string }[]
  }
}

export const cloudflareNotice: CloudflareNotice = {
  title: 'Datenschutzerklärung — Cloudflare Pages',
  updated: 'Stand: 5. Dezember 2026',
  controller: {
    title: 'Verantwortlicher',
    address: [
      'Maksym Rechyn',
      'Wormser Landstraße 169',
      '67346 Speyer',
      'Deutschland'
    ],
    email: {
      label: 'E-Mail',
      text: 'maxr19777@gmail.com',
      url: 'mailto:maxr19777@gmail.com'
    }
  },
  sections: [
    {
      id: 'purpose',
      title: 'Geltungsbereich und Zweck',
      paragraphs: [
        'Diese Erklärung gilt für das persönliche berufliche Portfolio unter **https://maksym-rechyn.pages.dev/**. Das Portfolio dient der Darstellung meines beruflichen Hintergrunds, meiner Fähigkeiten und ausgewählter Projekte sowie der Suche nach einer Festanstellung oder einem Praktikum. Es umfasst statische Inhalte, Projektfilter, eine interaktive Bildansicht und Kontaktmöglichkeiten über externe Links. Es gibt keine Konten, Bestellvorgänge, Newsletter oder webbasierten Kontaktformulare. Für die weiterhin auf GitHub Pages angebotene Website gilt die dort bereitgestellte Datenschutzerklärung.'
      ]
    },
    {
      id: 'hosting',
      title: 'Hosting und technische Zugriffsdaten',
      paragraphs: [
        'Ich nutze Cloudflare Pages zur Bereitstellung des Portfolios. Beim Aufruf verarbeitet der Hostingdienst technische Zugriffsdaten, die bei der Verbindung und Auslieferung anfallen. Dazu gehören die IP-Adresse und Angaben zur Anfrage, etwa zur aufgerufenen Ressource. Cloudflare nennt außerdem Routingdaten und weitere technische Verkehrsdaten. Die Verarbeitung dient der Auslieferung, der Fehlerbehebung sowie dem stabilen und sicheren Betrieb der Website. Dazu kann die Erkennung und Abwehr missbräuchlicher Zugriffe gehören.'
      ]
    },
    {
      id: 'basis',
      title: 'Rechtsgrundlagen und berechtigte Interessen',
      paragraphs: [
        'Die Verarbeitung der zur Bereitstellung und Absicherung erforderlichen Zugriffsdaten stütze ich auf Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt in einer zuverlässigen, sicheren und erreichbaren beruflichen Präsentation. Die erforderlichen Verbindungsdaten fallen beim Abruf technisch an. Die von mir bereitgestellten Funktionen beschränken sich auf den Zweck des Portfolios.',
        'Berufliche E-Mail-Anfragen bearbeite ich auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Das berechtigte Interesse besteht im beruflichen Austausch und in der Beantwortung Ihrer Anfrage.'
      ]
    },
    {
      id: 'email',
      title: 'Kontaktaufnahme per E-Mail',
      paragraphs: [
        'Der E-Mail-Link übergibt die Zieladresse an Ihr E-Mail-Programm. Wenn Sie eine Nachricht versenden, verarbeite ich Ihre Absenderadresse, den Inhalt der Nachricht und gegebenenfalls Anhänge sowie weitere von Ihnen mitgeteilte Angaben. Dafür nutze ich ein persönliches Gmail-Konto von Google. Für Nutzer im Europäischen Wirtschaftsraum nennt Google für die in seiner Datenschutzerklärung beschriebene Verarbeitung Google Ireland Limited als Verantwortlichen.',
        'Die Übermittlung personenbezogener Daten bei einer Kontaktaufnahme ist freiwillig. Ohne die für eine Antwort notwendigen Kontaktangaben kann ich Ihre Anfrage gegebenenfalls nicht beantworten. Senden Sie bitte nur Angaben und Anhänge, die für Ihr Anliegen erforderlich sind.'
      ]
    },
    {
      id: 'external',
      title: 'Externe Links',
      paragraphs: [
        'Das Portfolio enthält Links zu LinkedIn und GitHub sowie zur veröffentlichten StudioFlow-Demonstration und ihrem Quellcode. Diese Links sind gewöhnliche Verweise. Beim Laden des Portfolios werden die verlinkten Dienste durch diese Links nicht als Inhalte eingebettet. Wenn Sie einem Link folgen, verarbeitet der jeweilige Zieldienst die bei diesem Aufruf anfallenden Daten nach seinen eigenen Datenschutzhinweisen. Soweit externe Profil- und Projektlinks in einem neuen Tab geöffnet werden, verwendet das Portfolio `noopener noreferrer` und unterdrückt damit den Zugriff auf das Ursprungsfenster und die Übermittlung des Referrers.'
      ]
    },
    {
      id: 'storage',
      title: 'Cookies, Browserspeicher und Reichweitenmessung',
      paragraphs: [
        'Der geprüfte Portfolio-Code setzt keine eigenen Cookies und nutzt weder `localStorage` noch `sessionStorage`. Die Anwendung enthält keine Analyse-, Werbe- oder Tracking-Skripte, sozialen Widgets, eingebetteten Videos oder extern gehosteten Schriftarten. Programme und Bilder werden vom selben Website-Ursprung geladen. Die Darstellung bereits erstellter Bilder bindet den Bilddienst, mit dem sie bearbeitet wurden, nicht in das Portfolio ein.',
        'Cloudflare kann abhängig von den eingesetzten Schutzfunktionen technische Browserprüfungen durchführen oder Sicherheits-Cookies verwenden. Diese dienen nach den Anbieterangaben etwa der Unterscheidung legitimer Zugriffe von missbräuchlichem Datenverkehr. Informationen zu einzelnen Mechanismen und Laufzeiten enthält Cloudflares Cookie-Dokumentation. Eine Nutzung der optionalen Cloudflare Web Analytics ist für dieses Portfolio nicht vorgesehen.'
      ]
    },
    {
      id: 'recipients',
      title: 'Empfänger und Auftragsverarbeitung',
      paragraphs: [
        'Empfänger der zur Bereitstellung des Portfolios verarbeiteten Zugriffsdaten ist Cloudflare, Inc., USA. Soweit Cloudflare personenbezogene Daten zur Erbringung des Hostingdienstes in meinem Auftrag verarbeitet, handelt Cloudflare als Auftragsverarbeiter. Für die davon erfasste Verarbeitung gilt das nach Ziffer 6.1 des Self-Serve Subscription Agreement einbezogene Data Processing Addendum (DPA) nach Art. 28 DSGVO. Cloudflare kann im Rahmen des DPA Unterauftragsverarbeiter einsetzen und veröffentlicht hierzu eine Liste.',
        'Für die Verarbeitungen, deren Zwecke und Mittel Cloudflare selbst bestimmt, handelt Cloudflare als eigener Verantwortlicher. Cloudflare erläutert diese Verarbeitungen, ihre Rechtsgrundlagen und die Betroffenenrechte in seiner eigenen Datenschutzerklärung.',
        'Google erhält die Daten, die bei der E-Mail-Kommunikation über Gmail verarbeitet werden. Google nennt verbundene Unternehmen und eingesetzte Dienstleister als mögliche weitere Empfänger. Beim Öffnen externer Links erhalten die jeweiligen Zieldienste die für den dortigen Abruf anfallenden Daten.'
      ]
    },
    {
      id: 'retention',
      title: 'Speicherdauer',
      paragraphs: [
        'Für technische Zugriffsdaten, die Cloudflare speichert, richtet sich die Speicherdauer nach dem jeweiligen Verarbeitungszweck und danach, wie lange die Daten hierfür erforderlich sind. Cloudflare nennt außerdem Art und Umfang der Daten sowie gesetzliche und vertragliche Pflichten als Kriterien. Maßgebliche Zwecke sind hier insbesondere die Bereitstellung und die Sicherheit des Dienstes. Für technische Zugriffsdaten von Pages Free nennen die veröffentlichten Informationen keine projektspezifische feste Frist.',
        'Berufliche E-Mails werden im persönlichen Gmail-Postfach bearbeitet. Ab der Inbetriebnahme dieses Portfolios auf Cloudflare Pages prüfe ich einmal im Monat, welche Nachrichten und Anhänge noch erforderlich sind. Nicht mehr benötigte Korrespondenz und Anhänge lösche ich bei dieser Prüfung manuell, soweit kein konkreter rechtlicher Aufbewahrungsgrund besteht. Bei einem laufenden Bewerbungsverfahren oder einem konkreten rechtlichen Grund bewahre ich die hierfür erforderlichen Daten bis zum Wegfall dieser Notwendigkeit auf. Laut Gmail-Hilfe werden Nachrichten im Papierkorb nach 30 Tagen endgültig gelöscht, sofern sie nicht vorher endgültig entfernt werden. Diese Regel bezieht sich auf den Papierkorb.'
      ]
    },
    {
      id: 'transfers',
      title: 'Übermittlungen in Drittländer',
      paragraphs: [
        'Cloudflare und seine Unterauftragsverarbeiter können personenbezogene Daten außerhalb des Europäischen Wirtschaftsraums verarbeiten, unter anderem in den USA. Cloudflare gibt an, am EU-US Data Privacy Framework teilzunehmen. Soweit eine Übermittlung an einen entsprechend zertifizierten US-Empfänger vom Rahmenwerk erfasst ist, stützt sie sich auf den Angemessenheitsbeschluss der Europäischen Kommission nach Art. 45 DSGVO.',
        'Für vom DPA erfasste Übermittlungen ohne einschlägigen Angemessenheitsmechanismus sieht Ziffer 6 des DPA die EU-Standardvertragsklauseln nach Art. 46 Abs. 2 lit. c DSGVO und die dort vorgesehenen ergänzenden Schutzmaßnahmen vor. Weitere Informationen zu den einschlägigen Garantien und eine Kopie der anwendbaren Standardvertragsklauseln können Sie beim oben genannten Verantwortlichen anfordern.',
        'Google beschreibt internationale Datenverarbeitungen und in seinen Rahmenbedingungen Übermittlungsmechanismen wie Angemessenheitsbeschlüsse, das Data Privacy Framework und Standardvertragsklauseln. Details sind den unten verlinkten Informationen für die jeweils betroffene Verarbeitung zu entnehmen.'
      ]
    },
    {
      id: 'rights',
      title: 'Ihre Rechte',
      paragraphs: [
        'Unter den jeweils geltenden Voraussetzungen haben Sie das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18) und Datenübertragbarkeit (Art. 20). Soweit eine Verarbeitung auf Ihrer Einwilligung beruht, können Sie diese für die Zukunft widerrufen (Art. 7 Abs. 3). Für diese Rechte können Sie sich an die oben genannte Kontaktadresse wenden. Durch das Portfolio erfolgt keine automatisierte Entscheidung im Sinne von Art. 22 DSGVO.'
      ]
    },
    {
      id: 'objection',
      title: 'Widerspruchsrecht',
      paragraphs: [
        'Bei Verarbeitungen auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO können Sie jederzeit aus Gründen, die sich aus Ihrer besonderen Situation ergeben, Widerspruch nach Art. 21 DSGVO einlegen.'
      ]
    },
    {
      id: 'complaint',
      title: 'Beschwerderecht',
      paragraphs: [
        'Sie haben nach Art. 77 DSGVO das Recht, Beschwerde bei einer Datenschutzaufsichtsbehörde einzulegen. Dafür kommt insbesondere die Aufsichtsbehörde an Ihrem gewöhnlichen Aufenthaltsort, Arbeitsplatz oder am Ort des mutmaßlichen Verstoßes in Betracht. In Rheinland-Pfalz ist dies der Landesbeauftragte für den Datenschutz und die Informationsfreiheit Rheinland-Pfalz.'
      ]
    }
  ],
  sources: {
    title: 'Quellen',
    links: [
      {
        label: 'Cloudflare Privacy Policy',
        url: 'https://www.cloudflare.com/privacypolicy/'
      },
      {
        label: 'Cloudflare Self-Serve Subscription Agreement',
        url: 'https://www.cloudflare.com/terms/'
      },
      {
        label: 'Cloudflare Data Processing Addendum',
        url: 'https://www.cloudflare.com/cloudflare-customer-dpa/'
      },
      {
        label: 'Cloudflare Sub-Processors',
        url: 'https://www.cloudflare.com/gdpr/subprocessors/'
      },
      {
        label: 'Cloudflare Cookies',
        url: 'https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/'
      },
      {
        label: 'Google-Datenschutzerklärung',
        url: 'https://policies.google.com/privacy?hl=de'
      },
      {
        label: 'Google-Rahmenbedingungen für Datenübermittlungen',
        url: 'https://policies.google.com/privacy/frameworks?hl=de'
      },
      {
        label: 'Gmail-Hilfe zum Löschen von Nachrichten',
        url: 'https://support.google.com/mail/answer/7401?hl=de'
      },
      {
        label: 'Datenschutz-Grundverordnung',
        url: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj/deu'
      },
      {
        label: 'LfDI Rheinland-Pfalz',
        url: 'https://www.datenschutz.rlp.de/'
      }
    ]
  }
}
