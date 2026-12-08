/* Per-language strings for the deadline tracker and the contact form.
   English lives in app.js; each language here overrides it. Loaded before app.js. */
window.APP_I18N = {
  fr: {
    locale: "fr-FR",
    s: {
      day: "Jour {n}", notHere: "Pas encore arrivé", lands: "Arrive le {date}", idle: "Le compteur n'a pas démarré",
      landed: "Arrivé le {date}, jour <b>{n}</b>", pastLimit: "Limite dépassée", railLabel: "Jours utilisés sur 90",
      vName: "votre nom", vMail: "un e-mail professionnel", vPhone: "un numéro de téléphone",
      add: "Merci d'ajouter {list}.", sending: "Envoi en cours...",
      fail: 'Nous n\'avons pas pu envoyer ce message automatiquement. Veuillez <a href="{href}">nous écrire avec vos informations déjà remplies</a>, ou écrire à hello@talentspainrelocation.com.',
      subject: "Demande de {name}",
      lbName: "Nom", lbCo: "Entreprise", lbMail: "E-mail", lbFrom: "Provenance", lbWho: "Personnes concernées", lbWhen: "Quand", lbReach: "Contact",
      reachCall: "rappel, {phone}, {time} (heure d'Espagne)", reachMail: "e-mail",
      okCall: "Merci, {first}. Nous vous appellerons {time} (heure d'Espagne) sous un jour ouvré.",
      okMail: "Merci, {first}. Nous vous répondrons par e-mail sous un jour ouvré.",
      times: { "Morning": "dans la matinée", "Afternoon": "dans l'après-midi", "Any time": "à tout moment de la journée" }
    },
    tabs: {
      uk: {
        intro: "Les 90 jours de chaque personne commencent le jour de son arrivée, et les familles arrivent rarement ensemble. Déplacez le curseur pour voir qui atteint la limite en premier.",
        people: ["Priya, la recrue", "Marco, conjoint", "Leo, 7 ans"],
        chips: { ok: "Dans les temps", warn: "Prendre rendez-vous", urgent: "Déposer cette semaine", late: "Plus de 90 jours" },
        msgs: {
          ok: "Tout le monde est dans les temps. Prochaine étape : rassembler les actes d'état civil de chacun, avec apostilles.",
          okWait: "Dans les temps. La famille arrive le {date} ; ses actes d'état civil et le dossier du foyer doivent être prêts avant.",
          warn: "Il reste {left} jours à {who}. Prenez rendez-vous au bureau des étrangers dès maintenant ; les créneaux peuvent être à plusieurs semaines.",
          urgent: "Il reste {left} jours à {who}. La demande doit être déposée cette semaine.",
          late: "{who} a dépassé 90 jours. Parlez à notre avocat aujourd'hui, avant tout déplacement."
        },
        lastLabel: "Dernier jour", leftLabel: "jours restants",
        legend: "Les citoyens britanniques peuvent séjourner 90 jours sur 180 sans visa. Le repère rouge marque le jour 83. Famille donnée à titre d'exemple : Priya arrive la première pour le poste, Marco et Leo suivent un mois plus tard."
      },
      us: {
        intro: "Les 90 jours de chaque personne commencent le jour de son arrivée, et les familles arrivent rarement ensemble. Déplacez le curseur pour voir qui atteint la limite en premier.",
        people: ["Jordan, la recrue", "Sam, conjoint", "Ava, 9 ans"],
        chips: { ok: "Dans les temps", warn: "Prendre rendez-vous", urgent: "Déposer cette semaine", late: "Plus de 90 jours" },
        msgs: {
          ok: "Tout le monde est dans les temps. Prochaine étape : rassembler les actes d'état civil de chacun, avec apostilles.",
          okWait: "Dans les temps. La famille arrive le {date} ; ses actes d'état civil et le dossier du foyer doivent être prêts avant.",
          warn: "Il reste {left} jours à {who}. Prenez rendez-vous au bureau des étrangers dès maintenant ; les créneaux peuvent être à plusieurs semaines.",
          urgent: "Il reste {left} jours à {who}. La demande doit être déposée cette semaine.",
          late: "{who} a dépassé 90 jours. Parlez à notre avocat aujourd'hui, avant tout déplacement."
        },
        lastLabel: "Dernier jour", leftLabel: "jours restants",
        legend: "Les citoyens américains peuvent séjourner 90 jours sur 180 sans visa. Le repère rouge marque le jour 83. Un séjour plus long exige un permis, par exemple professionnel hautement qualifié, mutation intragroupe ou télétravail international. Famille donnée à titre d'exemple : Jordan arrive le premier pour le poste, Sam et Ava suivent un mois plus tard."
      },
      anz: {
        intro: "Les citoyens australiens, néo-zélandais et canadiens disposent chacun de 90 jours sans visa, comptés à partir du jour d'arrivée de chaque personne.",
        people: ["Mia, la recrue", "Tom, conjoint", "Noah, 6 ans"],
        chips: { ok: "Dans les temps", warn: "Prendre rendez-vous", urgent: "Déposer cette semaine", late: "Plus de 90 jours" },
        msgs: {
          ok: "Tout le monde est dans les temps. Prochaine étape : rassembler les actes d'état civil de chacun, avec apostilles.",
          okWait: "Dans les temps. La famille arrive le {date} ; ses actes d'état civil et le dossier du foyer doivent être prêts avant.",
          warn: "Il reste {left} jours à {who}. Prenez rendez-vous au bureau des étrangers dès maintenant ; les créneaux peuvent être à plusieurs semaines.",
          urgent: "Il reste {left} jours à {who}. La demande doit être déposée cette semaine.",
          late: "{who} a dépassé 90 jours. Parlez à notre avocat aujourd'hui, avant tout déplacement."
        },
        lastLabel: "Dernier jour", leftLabel: "jours restants",
        legend: "Le repère rouge marque le jour 83. Les visas vacances-travail (de 18 à 30 ans) sont une voie distincte pour les particuliers, et non une mobilité organisée par l'employeur. Famille donnée à titre d'exemple : Mia arrive la première pour le poste, Tom et Noah suivent un mois plus tard."
      },
      fr: {
        intro: "Les citoyens de l'UE n'ont pas de limite de séjour sans visa, mais chacun doit s'inscrire comme résident au bout de trois mois. Les trois mois de chaque personne commencent le jour de son arrivée.",
        people: ["Claire, la recrue", "Julien, conjoint", "Léo, 7 ans"],
        chips: { ok: "Dans les temps", warn: "Prendre rendez-vous", urgent: "S'inscrire cette semaine", late: "Plus de 3 mois" },
        msgs: {
          ok: "Tout le monde est dans les temps. Prochaine étape : rassembler les actes d'état civil de chacun et les documents de détachement de l'employeur.",
          okWait: "Dans les temps. La famille arrive le {date} ; ses actes d'état civil et le dossier d'inscription doivent être prêts avant.",
          warn: "Il reste {left} jours à {who} pour s'inscrire. Prenez rendez-vous dès maintenant ; les créneaux peuvent être à plusieurs semaines.",
          urgent: "Il reste {left} jours à {who}. L'inscription doit être faite cette semaine.",
          late: "{who} a dépassé trois mois. Parlez à notre avocat aujourd'hui."
        },
        lastLabel: "S'inscrire avant le", leftLabel: "jours pour s'inscrire",
        legend: "Le repère rouge marque le jour 83. Famille donnée à titre d'exemple : Claire arrive la première pour le poste, Julien et Léo suivent un mois plus tard."
      }
    }
  },

  es: {
    locale: "es-ES",
    s: {
      day: "Día {n}", notHere: "Aún no ha llegado", lands: "Llega el {date}", idle: "El plazo aún no ha empezado",
      landed: "Llegó el {date}, día <b>{n}</b>", pastLimit: "Plazo superado", railLabel: "Días usados de 90",
      vName: "su nombre", vMail: "un correo de trabajo", vPhone: "un número de teléfono",
      add: "Por favor, añada {list}.", sending: "Enviando...",
      fail: 'No hemos podido enviar este mensaje automáticamente. Por favor, <a href="{href}">escríbanos con sus datos ya rellenados</a>, o escriba a hello@talentspainrelocation.com.',
      subject: "Consulta de {name}",
      lbName: "Nombre", lbCo: "Empresa", lbMail: "Correo", lbFrom: "Procedencia", lbWho: "Quién se traslada", lbWhen: "Cuándo", lbReach: "Contacto",
      reachCall: "llamada, {phone}, {time} (hora de España)", reachMail: "correo electrónico",
      okCall: "Gracias, {first}. Le llamaremos {time} (hora de España) en un día laborable.",
      okMail: "Gracias, {first}. Le escribiremos por correo en un día laborable.",
      times: { "Morning": "por la mañana", "Afternoon": "por la tarde", "Any time": "a cualquier hora" }
    },
    tabs: {
      uk: {
        intro: "Los 90 días de cada persona empiezan el día en que llega, y las familias rara vez llegan juntas. Mueva el control deslizante para ver a quién se le acaba primero.",
        people: ["Priya, la contratada", "Marco, pareja", "Leo, 7 años"],
        chips: { ok: "Al día", warn: "Pedir cita", urgent: "Presentar esta semana", late: "Más de 90 días" },
        msgs: {
          ok: "Todos van al día. Siguiente paso: reunir los documentos de estado civil de cada persona con sus apostillas.",
          okWait: "Al día. La familia llega el {date}, así que sus documentos de estado civil y el papeleo del hogar deben estar listos antes.",
          warn: "A {who} le quedan {left} días. Pida cita en extranjería ya; las citas pueden tardar semanas.",
          urgent: "A {who} le quedan {left} días. La solicitud debe presentarse esta semana.",
          late: "{who} ha superado los 90 días. Hable hoy con nuestro abogado antes de que nadie viaje."
        },
        lastLabel: "Último día", leftLabel: "días restantes",
        legend: "Los ciudadanos del Reino Unido pueden permanecer 90 días en cualquier periodo de 180 sin visado. La marca roja señala el día 83. Familia de ejemplo: Priya llega primero por el trabajo, Marco y Leo la siguen un mes después."
      },
      us: {
        intro: "Los 90 días de cada persona empiezan el día en que llega, y las familias rara vez llegan juntas. Mueva el control deslizante para ver a quién se le acaba primero.",
        people: ["Jordan, el contratado", "Sam, pareja", "Ava, 9 años"],
        chips: { ok: "Al día", warn: "Pedir cita", urgent: "Presentar esta semana", late: "Más de 90 días" },
        msgs: {
          ok: "Todos van al día. Siguiente paso: reunir los documentos de estado civil de cada persona con sus apostillas.",
          okWait: "Al día. La familia llega el {date}, así que sus documentos de estado civil y el papeleo del hogar deben estar listos antes.",
          warn: "A {who} le quedan {left} días. Pida cita en extranjería ya; las citas pueden tardar semanas.",
          urgent: "A {who} le quedan {left} días. La solicitud debe presentarse esta semana.",
          late: "{who} ha superado los 90 días. Hable hoy con nuestro abogado antes de que nadie viaje."
        },
        lastLabel: "Último día", leftLabel: "días restantes",
        legend: "Los ciudadanos estadounidenses pueden permanecer 90 días en cualquier periodo de 180 sin visado. La marca roja señala el día 83. Las estancias más largas requieren un permiso, como el de profesional altamente cualificado, el traslado intraempresarial o el de teletrabajo internacional. Familia de ejemplo: Jordan llega primero por el trabajo, Sam y Ava le siguen un mes después."
      },
      anz: {
        intro: "Los ciudadanos de Australia, Nueva Zelanda y Canadá disponen cada uno de 90 días sin visado, contados desde el día en que llega cada persona.",
        people: ["Mia, la contratada", "Tom, pareja", "Noah, 6 años"],
        chips: { ok: "Al día", warn: "Pedir cita", urgent: "Presentar esta semana", late: "Más de 90 días" },
        msgs: {
          ok: "Todos van al día. Siguiente paso: reunir los documentos de estado civil de cada persona con sus apostillas.",
          okWait: "Al día. La familia llega el {date}, así que sus documentos de estado civil y el papeleo del hogar deben estar listos antes.",
          warn: "A {who} le quedan {left} días. Pida cita en extranjería ya; las citas pueden tardar semanas.",
          urgent: "A {who} le quedan {left} días. La solicitud debe presentarse esta semana.",
          late: "{who} ha superado los 90 días. Hable hoy con nuestro abogado antes de que nadie viaje."
        },
        lastLabel: "Último día", leftLabel: "días restantes",
        legend: "La marca roja señala el día 83. Los visados de vacaciones y trabajo (de 18 a 30 años) son una vía distinta para particulares, no una reubicación por parte de la empresa. Familia de ejemplo: Mia llega primero por el trabajo, Tom y Noah la siguen un mes después."
      },
      fr: {
        intro: "Los ciudadanos de la UE no tienen un límite de estancia sin visado, pero todos deben registrarse como residentes a los tres meses. Los tres meses de cada persona empiezan el día en que llega.",
        people: ["Claire, la contratada", "Julien, pareja", "Léo, 7 años"],
        chips: { ok: "Al día", warn: "Pedir cita", urgent: "Registrar esta semana", late: "Más de 3 meses" },
        msgs: {
          ok: "Todos van al día. Siguiente paso: reunir los documentos de estado civil de cada persona y el papeleo de desplazamiento de la empresa.",
          okWait: "Al día. La familia llega el {date}, así que sus documentos de estado civil y el papeleo de registro deben estar listos antes.",
          warn: "A {who} le quedan {left} días para registrarse. Pida cita ya; las citas pueden tardar semanas.",
          urgent: "A {who} le quedan {left} días. Debe registrarse esta semana.",
          late: "{who} ha superado los tres meses. Hable hoy con nuestro abogado."
        },
        lastLabel: "Registrarse antes del", leftLabel: "días para registrarse",
        legend: "La marca roja señala el día 83. Familia de ejemplo: Claire llega primero por el trabajo, Julien y Léo la siguen un mes después."
      }
    }
  },

  de: {
    locale: "de-DE",
    s: {
      day: "Tag {n}", notHere: "Noch nicht da", lands: "Ankunft am {date}", idle: "Die Frist läuft noch nicht",
      landed: "Angekommen am {date}, Tag <b>{n}</b>", pastLimit: "Frist überschritten", railLabel: "Verbrauchte Tage von 90",
      vName: "Ihren Namen", vMail: "eine geschäftliche E-Mail-Adresse", vPhone: "eine Telefonnummer",
      add: "Bitte ergänzen Sie {list}.", sending: "Wird gesendet...",
      fail: 'Wir konnten diese Nachricht nicht automatisch senden. Bitte <a href="{href}">schreiben Sie uns mit bereits ausgefüllten Angaben</a> oder an hello@talentspainrelocation.com.',
      subject: "Anfrage von {name}",
      lbName: "Name", lbCo: "Unternehmen", lbMail: "E-Mail", lbFrom: "Herkunft", lbWho: "Wer zieht um", lbWhen: "Wann", lbReach: "Kontakt",
      reachCall: "Rückruf, {phone}, {time} (spanische Zeit)", reachMail: "E-Mail",
      okCall: "Danke, {first}. Wir rufen Sie {time} (spanische Zeit) innerhalb eines Werktags an.",
      okMail: "Danke, {first}. Wir antworten Ihnen innerhalb eines Werktags per E-Mail.",
      times: { "Morning": "am Vormittag", "Afternoon": "am Nachmittag", "Any time": "zu einer beliebigen Zeit" }
    },
    tabs: {
      uk: {
        intro: "Die 90 Tage jeder Person beginnen am Tag ihrer Ankunft, und Familien kommen selten gemeinsam an. Bewegen Sie den Regler, um zu sehen, wessen Frist zuerst abläuft.",
        people: ["Priya, die Fachkraft", "Marco, Partner", "Leo, 7 Jahre"],
        chips: { ok: "Im Plan", warn: "Termin buchen", urgent: "Diese Woche einreichen", late: "Über 90 Tage" },
        msgs: {
          ok: "Alle liegen im Plan. Nächster Schritt: die Personenstandsurkunden jeder Person mit Apostillen zusammentragen.",
          okWait: "Im Plan. Die Familie kommt am {date} an, daher müssen ihre Urkunden und die Haushaltsunterlagen vorher bereit sein.",
          warn: "{who} hat noch {left} Tage. Buchen Sie jetzt den Termin bei der Ausländerbehörde; Termine können Wochen entfernt sein.",
          urgent: "{who} hat noch {left} Tage. Der Antrag muss diese Woche eingereicht werden.",
          late: "{who} hat 90 Tage überschritten. Sprechen Sie heute mit unserem Rechtsanwalt, bevor jemand reist."
        },
        lastLabel: "Letzter Tag", leftLabel: "Tage übrig",
        legend: "Britische Staatsangehörige dürfen sich in jedem Zeitraum von 180 Tagen 90 Tage ohne Visum aufhalten. Die rote Markierung zeigt Tag 83. Nur ein Beispiel: Priya kommt zuerst für die Stelle, Marco und Leo folgen einen Monat später."
      },
      us: {
        intro: "Die 90 Tage jeder Person beginnen am Tag ihrer Ankunft, und Familien kommen selten gemeinsam an. Bewegen Sie den Regler, um zu sehen, wessen Frist zuerst abläuft.",
        people: ["Jordan, die Fachkraft", "Sam, Partner", "Ava, 9 Jahre"],
        chips: { ok: "Im Plan", warn: "Termin buchen", urgent: "Diese Woche einreichen", late: "Über 90 Tage" },
        msgs: {
          ok: "Alle liegen im Plan. Nächster Schritt: die Personenstandsurkunden jeder Person mit Apostillen zusammentragen.",
          okWait: "Im Plan. Die Familie kommt am {date} an, daher müssen ihre Urkunden und die Haushaltsunterlagen vorher bereit sein.",
          warn: "{who} hat noch {left} Tage. Buchen Sie jetzt den Termin bei der Ausländerbehörde; Termine können Wochen entfernt sein.",
          urgent: "{who} hat noch {left} Tage. Der Antrag muss diese Woche eingereicht werden.",
          late: "{who} hat 90 Tage überschritten. Sprechen Sie heute mit unserem Rechtsanwalt, bevor jemand reist."
        },
        lastLabel: "Letzter Tag", leftLabel: "Tage übrig",
        legend: "US-Bürger dürfen sich in jedem Zeitraum von 180 Tagen 90 Tage ohne Visum aufhalten. Die rote Markierung zeigt Tag 83. Längere Aufenthalte erfordern eine Genehmigung, etwa für hochqualifizierte Fachkräfte, konzerninterne Versetzung oder internationales Telearbeiten. Nur ein Beispiel: Jordan kommt zuerst für die Stelle, Sam und Ava folgen einen Monat später."
      },
      anz: {
        intro: "Bürger Australiens, Neuseelands und Kanadas haben jeweils 90 Tage ohne Visum, gezählt ab dem Tag, an dem jede Person ankommt.",
        people: ["Mia, die Fachkraft", "Tom, Partner", "Noah, 6 Jahre"],
        chips: { ok: "Im Plan", warn: "Termin buchen", urgent: "Diese Woche einreichen", late: "Über 90 Tage" },
        msgs: {
          ok: "Alle liegen im Plan. Nächster Schritt: die Personenstandsurkunden jeder Person mit Apostillen zusammentragen.",
          okWait: "Im Plan. Die Familie kommt am {date} an, daher müssen ihre Urkunden und die Haushaltsunterlagen vorher bereit sein.",
          warn: "{who} hat noch {left} Tage. Buchen Sie jetzt den Termin bei der Ausländerbehörde; Termine können Wochen entfernt sein.",
          urgent: "{who} hat noch {left} Tage. Der Antrag muss diese Woche eingereicht werden.",
          late: "{who} hat 90 Tage überschritten. Sprechen Sie heute mit unserem Rechtsanwalt, bevor jemand reist."
        },
        lastLabel: "Letzter Tag", leftLabel: "Tage übrig",
        legend: "Die rote Markierung zeigt Tag 83. Working-Holiday-Visa (18 bis 30 Jahre) sind ein eigener Weg für Einzelpersonen und keine Entsendung durch den Arbeitgeber. Nur ein Beispiel: Mia kommt zuerst für die Stelle, Tom und Noah folgen einen Monat später."
      },
      fr: {
        intro: "EU-Bürger haben keine Aufenthaltsgrenze ohne Visum, müssen sich aber nach drei Monaten als Einwohner anmelden. Die drei Monate jeder Person beginnen am Tag ihrer Ankunft.",
        people: ["Claire, die Fachkraft", "Julien, Partner", "Léo, 7 Jahre"],
        chips: { ok: "Im Plan", warn: "Termin buchen", urgent: "Diese Woche anmelden", late: "Über 3 Monate" },
        msgs: {
          ok: "Alle liegen im Plan. Nächster Schritt: die Personenstandsurkunden jeder Person und die Entsendeunterlagen des Arbeitgebers zusammentragen.",
          okWait: "Im Plan. Die Familie kommt am {date} an, daher müssen ihre Urkunden und die Anmeldeunterlagen vorher bereit sein.",
          warn: "{who} hat noch {left} Tage für die Anmeldung. Buchen Sie jetzt den Termin; Termine können Wochen entfernt sein.",
          urgent: "{who} hat noch {left} Tage. Die Anmeldung muss diese Woche erfolgen.",
          late: "{who} hat drei Monate überschritten. Sprechen Sie heute mit unserem Rechtsanwalt."
        },
        lastLabel: "Anmelden bis", leftLabel: "Tage bis zur Anmeldung",
        legend: "Die rote Markierung zeigt Tag 83. Nur ein Beispiel: Claire kommt zuerst für die Stelle, Julien und Léo folgen einen Monat später."
      }
    }
  }
};
