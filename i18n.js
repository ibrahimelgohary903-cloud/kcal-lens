/* Two languages: English and Egyptian Arabic.
   Every screen is written in English in the code; this file turns the words into Arabic on the way to
   the screen, so the two languages cannot drift apart. The choice is kept on the phone. */
(function () {
  var L = 'en';
  try {
    var v = localStorage.getItem('kl.lang');
    if (v === 'ar' || v === 'en') L = v;
    else if ((navigator.language || '').toLowerCase().indexOf('ar') === 0) L = 'ar';   /* an Arabic phone starts in Arabic */
  } catch (e) { }

  /* exact matches */
  var AR = {
    "Today": "اليوم",
    "Add": "إضافة",
    "Progress": "التقدم",
    "Profile": "حسابي",
    "Settings": "الإعدادات",
    "Switch light or dark": "تبديل الفاتح والغامق",
    "Language": "اللغة",
    "Save": "حفظ",
    "Cancel": "إلغاء",
    "Delete": "مسح",
    "Delete the entry": "امسح الصنف",
    "Remove the voice note": "امسح التسجيل",
    "Remove the whole day": "امسح اليوم كله",
    "Remove the whole day?": "تمسح اليوم كله؟",
    "Remove all": "امسح الكل",
    "Undo": "رجّع",
    "Deleted": "اتمسح",
    "Restored": "رجع تاني",
    "This removes every food entry from that day. Water and your goal stay.": "ده بيمسح كل الأكل اللي في اليوم. المية والهدف بيفضلوا زي ما هما.",
    "Done": "تم",
    "Close": "إغلاق",
    "Send": "إرسال",
    "Skip": "تخطي",
    "Next item": "الصنف اللي بعده",
    "Back": "رجوع",
    "kcal": "سعرة",
    "Protein": "بروتين",
    "Carbs": "كاربس",
    "Fat": "دهون",
    "Set up your profile for a daily target": "اضبط بياناتك عشان يطلعلك هدف يومي",
    "Water": "المية",
    "Added to log": "اتضاف للسجل",
    "Set up your profile": "اضبط بياناتك",
    "Log your breakfast": "سجّل فطارك",
    "Log your lunch": "سجّل غداك",
    "Log your dinner": "سجّل عشاك",
    "Snacks": "سناكس",
    "Breakfast": "فطار",
    "Lunch": "غدا",
    "Dinner": "عشا",
    "Snack": "سناك",
    "Amount": "الكمية",
    "Add to Today": "ضيف لليوم",
    "Remove the voice note": "امسح التسجيل",
    "Play the voice note": "شغّل التسجيل",
    "Pause the voice note": "وقّف التسجيل",
    "Delete the voice note": "امسح التسجيل",
    "Your profile": "حسابك",
    "Set your details to get daily targets": "اكتب بياناتك عشان نطلعلك هدف يومي",
    "Change photo": "غيّر الصورة",
    "About you": "عنك",
    "Used to work out your daily targets": "بنحسب منها هدفك اليومي",
    "Name": "الاسم",
    "Sex": "النوع",
    "Male": "راجل",
    "Female": "ست",
    "Age": "السن",
    "Height": "الطول",
    "Weight": "الوزن",
    "Activity level": "مستوى الحركة",
    "How active you are in a normal week": "بتتحرك قد إيه في الأسبوع العادي",
    "Goal": "الهدف",
    "What you are working towards": "إيه اللي بتحاول توصله",
    "Your daily targets": "أهدافك اليومية",
    "kcal a day": "سعرة في اليوم",
    "Save profile": "حفظ البيانات",
    "Our kitchen": "مطبخنا",
    "The dishes your home cooks its own way": "الأكل اللي بيتكم بيعمله بطريقته",
    "Open our kitchen": "افتح مطبخنا",
    "Appearance": "الشكل",
    "Dark, light, or the same as your phone, plus your accent colour": "غامق أو فاتح أو زي تليفونك، ومعاهم لونك",
    "Dark, light, or the same as your phone, plus your own accent colour.": "غامق أو فاتح أو زي تليفونك، ومعاهم لونك.",
    "Notifications": "الإشعارات",
    "Reminders, meal times and the sound": "التنبيهات ومواعيد الوجبات والصوت",
    "AI and reading": "الذكاء والقراءة",
    "Your own Gemini key, kept on this phone": "مفتاح Gemini بتاعك، على التليفون بس",
    "Diagnostics": "التشخيص",
    "What is stopping notifications, and the fix": "إيه اللي مانع الإشعارات، والحل",
    "Backup": "النسخ الاحتياطي",
    "Backup and data": "النسخ والبيانات",
    "Copy your log out or bring it back": "خد نسخة من سجلك أو رجّعها",
    "Review": "رأيك",
    "Stars, words and a voice note": "نجوم وكلام وتسجيل صوتي",
    "Stars, your words, and a voice note if you want. It goes straight to Ibrahim.": "نجوم وكلامك، وتسجيل صوتي لو حابب. بيروح لإبراهيم على طول.",
    "App": "التطبيق",
    "Version, updates and what the numbers mean": "الإصدار والتحديثات ومعنى الأرقام",
    "Accent colour": "لون التمييز",
    "Your own colours": "ألوانك انت",
    "Accent": "اللون الأساسي",
    "Second colour": "اللون التاني",
    "Highlight": "لون التنبيه",
    "Match the second colour": "خلي التاني يليق عليه",
    "Buttons, the active tab and the charts": "الأزرار والتاب النشط والرسوم",
    "The other end of every gradient": "الطرف التاني في كل تدرج",
    "Over-target numbers and warnings": "أرقام الزيادة والتنبيهات",
    "Very pale colours are hard to read on the light theme.": "الألوان الفاتحة جداً صعب تتقرا في الوضع الفاتح.",
    "Blue": "أزرق",
    "Green": "أخضر",
    "Orange": "برتقالي",
    "Violet": "بنفسجي",
    "Teal": "تركواز",
    "Red": "أحمر",
    "Dark": "غامق",
    "Light": "فاتح",
    "Phone": "زي التليفون",
    "Allowed on this phone": "مسموح على التليفون ده",
    "Not allowed yet": "لسه مش مسموح",
    "New version available": "في إصدار جديد",
    "Meal reminders": "تنبيهات الوجبات",
    "Notification sound": "صوت الإشعار",
    "Phone default": "صوت التليفون",
    "Chime": "رنة",
    "Bell": "جرس",
    "Pop": "بوب",
    "From my phone": "من تليفوني",
    "Notification settings": "إعدادات الإشعارات",
    "Send a test notification": "ابعت إشعار تجربة",
    "Test in 60 seconds (real alarm)": "جرب بعد 60 ثانية (منبه حقيقي)",
    "Allow notifications": "اسمح بالإشعارات",
    "Allow exact alarms": "اسمح بالمنبهات الدقيقة",
    "Notifications work in the installed app.": "الإشعارات بتشتغل في التطبيق المثبت.",
    "Check for updates": "شوف لو في تحديث",
    "No key yet": "لسه مفيش مفتاح",
    "Add key": "ضيف المفتاح",
    "Paste your Gemini API key": "الصق مفتاح Gemini بتاعك",
    "Gemini API key": "مفتاح Gemini",
    "How Kcal Lens reads your food": "إزاي Kcal Lens بيقرا أكلك",
    "Your own key is saved on this phone": "مفتاحك انت محفوظ على الموبايل",
    "Using the built-in key": "بيستخدم المفتاح الجاهز",
    "Kcal Lens works out of the box. You do not need to add anything.": "Kcal Lens شغال على طول، مش محتاج تضيف حاجة.",
    "Use my own key instead": "استخدم مفتاحي أنا بداله",
    "Save my key": "احفظ مفتاحي",
    "Remove key": "شيل المفتاح",
    "Check the key": "جرّب المفتاح",
    "The key has not been checked yet.": "المفتاح لسه ما اتجربش.",
    "Checking…": "بنجرب…",
    "Asking Gemini for a one word answer…": "بنسأل Gemini كلمة واحدة…",
    "The free limit is used up for now. The key itself is fine, so try again in a minute.": "الحد المجاني خلص دلوقتي. المفتاح نفسه سليم، جرب تاني بعد دقيقة.",
    "The key was rejected. Check that you copied all of it, and that it is a Gemini API key.": "المفتاح اترفض. اتأكد إنك نسخته كله وإنه مفتاح Gemini API.",
    "That model is not available to this key. The key itself may still be fine.": "الموديل ده مش متاح للمفتاح. ممكن المفتاح نفسه يكون سليم.",
    "No internet connection, or the request could not be made.": "مفيش إنترنت، أو الطلب ماعرفش يتم.",
    "Paste a new key to replace it": "الصق مفتاح جديد بداله",
    "Kcal Lens reads photos and voice notes with Gemini. It comes ready to use, with the key already in it. If you want to use your own key instead, you can add it here.": "Kcal Lens بيقرا الصور والملاحظات الصوتية بـ Gemini. جاي جاهز والمفتاح جوّاه. لو عايز تستخدم مفتاحك انت بداله، ضيفه من هنا.",
    "Key needed: add it in Settings": "محتاج المفتاح: ضيفه من الإعدادات",
    "Account": "الحساب",
    "Email": "الإيميل",
    "Password": "كلمة السر",
    "Sign in": "تسجيل الدخول",
    "Create account": "اعمل حساب",
    "Forgot password": "نسيت كلمة السر",
    "Active": "نشيط",
    "Saved": "محفوظ",
    "Review or complaint": "رأي أو شكوى",
    "Your rating": "تقييمك",
    "Your words": "كلامك",
    "Write your review or complaint, and record a voice note if you like.": "اكتب رأيك أو شكوتك، ولو حابب سجّل ملاحظة بصوتك.",
    "Voice note (optional)": "ملاحظة صوتية (اختياري)",
    "Tap the mic to record": "دوس على الميك تسجل",
    "Record again": "سجّل تاني",
    "Recording": "بيسجل",
    "Record a voice note": "سجّل ملاحظة صوتية",
    "What works, what does not, what you want next...": "إيه اللي عاجبك، وإيه اللي مش عاجبك، وعايز إيه بعد كده...",
    "Write a review": "اكتب رأيك",
    "Photo": "صورة",
    "Manual": "يدوي",
    "Open camera": "افتح الكاميرا",
    "From gallery": "من الصور",
    "Capture": "صوّر",
    "Analyze food or drink": "حلّل الأكل أو الشرب",
    "Add item": "ضيف صنف",
    "Save to log": "احفظ في السجل",
    "What is it?": "ده إيه؟",
    "Details (optional, skip if unsure)": "تفاصيل (اختياري)",
    "The photo is sent to Google with your own key. Estimates are approximate.": "الصورة بتروح لجوجل بمفتاحك انت. الأرقام تقديرية.",
    "Adding to Today, as:": "بيتضاف لليوم، على إنه:",
    "Search food or drink": "دوّر على أكل أو شرب",
    "Anything else, e.g. 2 eggs, half a loaf of bread": "أي حاجة تانية، مثلاً 2 بيضة ونص رغيف",
    "Add today": "ضيف النهاردة",
    "Add to log": "ضيف للسجل",
    "Favorite": "المفضلة",
    "Create summary": "اعمل الملخص",
    "Doctor summary": "ملخص للدكتور",
    "Dishes": "الأطباق",
    "Mostly sitting": "قاعد أغلب الوقت",
    "Desk job, little exercise": "شغل مكتبي وحركة قليلة",
    "Light activity": "حركة خفيفة",
    "Walks or training 1 to 3 days a week": "مشي أو تمرين من يوم لتلات أيام في الأسبوع",
    "Training 3 to 5 days a week": "تمرين من تلات لخمس أيام في الأسبوع",
    "Hard training most days or a physical job": "تمرين شديد أغلب الأيام أو شغل بدني",
    "Very active": "نشاط عالي",
    "Lose weight": "أقلل وزني",
    "Maintain": "أحافظ على وزني",
    "Gain weight": "أزيد وزني",
    "Stay where you are": "فضّل زي ما انت",
    "About 10% more": "أكتر بحوالي 10%",
    "About 15% less": "أقل بحوالي 15%",
    "Estimate from the Mifflin-St Jeor formula for your goal. Not medical advice.": "تقدير بمعادلة Mifflin-St Jeor على حسب هدفك. مش نصيحة طبية.",
    "No weight logged yet.": "لسه مسجلتش وزنك.",
    "Paste a data copy here to restore it": "الصق نسخة البيانات هنا عشان ترجعها",
    "Restore data copy": "رجّع نسخة البيانات",
    "Share data copy": "شارك نسخة البيانات",
    "Share log (CSV)": "شارك السجل (CSV)",
    "Your name": "اسمك", "yrs": "سنة",
    "cm": "سم",
    "kg": "كجم",
    "Egyptian classics": "أكل مصري",
    "Breakfast & beans": "فطار وفول",
    "Foul and bread": "فول وعيش",
    "Meat": "لحوم",
    "Meat & fish": "لحوم وسمك",
    "Chicken & poultry": "فراخ وطيور",
    "Fish & seafood": "سمك ومأكولات بحرية",
    "Rice & pasta": "رز ومكرونة",
    "Bread & grains": "عيش وحبوب",
    "Bread & pastry": "عيش ومعجنات",
    "Vegetables": "خضار",
    "Fruit & veg": "فاكهة وخضار",
    "Fruit": "فاكهة",
    "Dairy": "ألبان",
    "Dairy & eggs": "ألبان وبيض",
    "Sandwiches & street food": "سندوتشات وأكل الشارع",
    "Fast food": "أكل سريع",
    "Soups": "شوربة",
    "Sweets & desserts": "حلويات",
    "Snacks & sweets": "سناكس وحلويات",
    "Sauces & extras": "صوصات وإضافات",
    "Drinks": "مشروبات",
    "Fats": "دهون",
    "Portion": "الحجم",
    "Veg & extras": "خضار وإضافات",
    "Little oil": "زيت قليل",
    "Lots of oil": "زيت كتير",
    "No oil": "من غير زيت",
    "Butter / ghee": "زبدة / سمنة",
    "Olive oil": "زيت زيتون",
    "Deep fried": "مقلي غزير",
    "Pan fried": "مقلي في طاسة",
    "Dressing / mayo": "دريسنج / مايونيز",
    "Tahini": "طحينة",
    "Battery saving is not holding the app back": "توفير البطارية مش مأثر على التطبيق",
    "Battery saving stops the app in the background, and the reminder never fires.": "توفير البطارية بيوقف التطبيق في الخلفية، والمنبه مابيجيش.",
    "Turn off the battery restriction": "شيل تقييد البطارية",
    "Keep Kcal Lens locked in recents": "خلي Kcal Lens مقفول في التطبيقات الأخيرة",
    "On Oppo, Realme and OnePlus, the phone clears apps out of memory when you swipe them away, and then no reminder can fire.": "في موبايلات Oppo و Realme و OnePlus، الموبايل بيشيل التطبيقات من الذاكرة لما تعمل swipe، وبعدها مفيش تذكير هيوصلك.",
    "Open recents (swipe up from the bottom), press and hold the Kcal Lens card, then tap Lock, or the padlock icon on the card.": "افتح التطبيقات الأخيرة (اسحب من تحت لفوق)، اضغط مطول على كارت Kcal Lens، وبعدين اختار قفل أو أيقونة القفل على الكارت.",
    "The lock icon stays on the card when it is locked. You only do this once.": "أيقونة القفل بتفضل على الكارت لما يكون مقفول. ده بتعمله مرة واحدة بس.",
    "Autostart is switched on for Kcal Lens": "التشغيل التلقائي متفعّل لتطبيق Kcal Lens",
    "Autostart lets Kcal Lens start by itself after you close it or restart the phone. Find Kcal Lens in the list and switch it on.": "التشغيل التلقائي بيخلي Kcal Lens يشتغل لوحده بعد ما تقفله أو تعيد تشغيل الموبايل. لاقي Kcal Lens في اللستة وخلّيه شغال.",
    "Open autostart settings": "افتح إعدادات التشغيل التلقائي",
    "Autostart": "التشغيل التلقائي",
    "This phone does not have an autostart setting, so there is nothing to switch on here.": "الموبايل ده ماعندوش إعداد تشغيل تلقائي، فمفيش حاجة تتفعّل هنا.",
    "The battery line above and the recents lock are what matter on this phone.": "سطر البطارية اللي فوق وقفل التطبيقات الأخيرة هما اللي يهموك في الموبايل ده.",
    "Notifications are allowed for Kcal Lens": "الإشعارات مسموحة لتطبيق Kcal Lens",
    "If this is off, nothing from the app can reach you.": "لو ده مقفول، مفيش حاجة من التطبيق هتوصلك.",
    "Allow notifications": "اسمح بالإشعارات",
    "Exact alarms are allowed": "المنبهات الدقيقة مسموحة",
    "Without this, Android delays a reminder until the phone wakes up, and sometimes it never comes.": "من غير ده، أندرويد بيأخر المنبه لحد ما الموبايل يصحى، وساعات مابيجيش خالص.",
    "Allow exact alarms": "اسمح بالمنبهات الدقيقة",
    "The 15-minute safety check is running": "فحص الأمان كل 15 دقيقة شغال",
    "If an alarm gets blocked, this check posts the reminder within a few minutes.": "لو المنبه اتمنع، الفحص ده بيبعت التذكير في خلال دقايق.",
    "Restart the check": "شغّل الفحص تاني",
    "Send a test now": "ابعت تجربة دلوقتي",
    "Test in 60 seconds (real alarm)": "تجربة بعد 60 ثانية (منبه حقيقي)",
    "Posted a notification just now. If you do not see it, check the sound and Do not disturb.": "اتبعت إشعار دلوقتي. لو مش شايفه، شوف الصوت وعدم الإزعاج.",
    "An alarm is set for 60 seconds from now. Close the app and wait - this is the one that proves reminders work, not just direct posts.": "فيه منبه متظبط بعد 60 ثانية. اقفل التطبيق واستنى - ده اللي بيثبت إن المنبهات شغالة، مش مجرد إشعار مباشر.",
    "Refresh diagnostics": "حدّث التشخيص",
    "Checking...": "بيشيّك...",
    "Refresh re-reads the phone state now.": "التحديث بيقرا حالة الموبايل تاني دلوقتي.",
    "If the 60-second test arrives, reminders work. If it does not, send me a picture of this screen.": "لو تجربة الستين ثانية وصلت، يبقى المنبهات شغالة. لو موصلتش، ابعتلي صورة الشاشة دي.",
    "OK": "تم",
    "Diagnostics": "التشخيص",
    "What is stopping notifications on this phone, and the one tap that fixes each line.": "إيه اللي مانع الإشعارات على الموبايل ده، والخطوة الواحدة اللي تصلّح كل سطر.",
    "The photo is sent to the Kcal Lens reading service. Estimates are approximate.": "الصورة بتروح لخدمة قراءة الأكل بتاعة Kcal Lens. الأرقام تقديرية.",
    "One page for your doctor in Arabic or English: daily averages, carbs per meal in Egyptian units, your heaviest days and your weight trend. Information only, not medical advice.": "صفحة واحدة للدكتور بالعربي أو الإنجليزي: المتوسط اليومي، الكاربس لكل وجبة بالوحدات المصرية، أتقل أيامك، واتجاه وزنك. معلومات بس، مش نصيحة طبية.",
    "Log your weight here to see how it changes over time. It is also what your daily targets are worked out from.": "سجّل وزنك هنا عشان تشوف بيتغير إزاي مع الوقت. ومنه كمان بنحسب هدفك اليومي.",
    "Add age, height and weight to get your own targets. These are default values.": "ضيف سنك وطولك ووزنك عشان تطلعلك أهدافك. الأرقام دي افتراضية.",
    "Tell it how your home cooks a dish, and every photo or voice note after that uses your version instead of the generic one.": "قولّه بيتكم بيعمل الطبق إزاي، وبعد كده أي صورة أو تسجيل صوتي هيستخدم نسختك بدل النسخة العامة.",
    "Sign in to keep your data on every phone. Or use the app without an account, data stays on this phone.": "سجّل الدخول عشان بياناتك تفضل معاك على أي موبايل. أو استخدم التطبيق من غير حساب، والبيانات تفضل على الموبايل ده.",
    "kcal/100 g": "سعرة/100 جم",
    "Nothing saved yet. Star an item or add one and it shows here.": "لسه مفيش حاجة محفوظة. نجم أي صنف أو ضيف واحد وهيتشال هنا.",
    "Nothing found. Try another word or estimate it with AI below.": "مفيش نتايج. جرّب كلمة تانية أو خلي الذكاء يقدّره من تحت.",
    "Change Accent": "غيّر اللون الأساسي",
    "Change Second colour": "غيّر اللون التاني",
    "Change Highlight": "غيّر لون التنبيه",
    "Light or dark": "فاتح أو غامق",
    "Language": "اللغة",
    "Voice note": "ملاحظة صوتية",
    "Item name": "اسم الصنف",
    "Calories for this item": "سعرات الصنف",
    "Amount in grams": "الكمية بالجرام",
    "Amount in ml": "الكمية بالمللي",
    "Stop recording": "وقّف التسجيل",
    "Record a voice note": "سجّل ملاحظة صوتية",
    "English": "English"
  };

  /* sentences with numbers in them */
  var ARP = [
    [/^(\d+) dishes? saved\. When Kcal Lens recognises one in a photo or voice note it uses your version\.$/, function (m) { return m[1] + ' طبق محفوظ. لما Kcal Lens يعرف واحد منهم في صورة أو تسجيل صوتي بيستخدم نسختك.'; }],
    [/^(\d[\d,]*)\s*kcal left of\s*(\d[\d,]*)$/, function (m) { return 'فاضل ' + m[1] + ' سعرة من ' + m[2]; }],
    [/^(\d[\d,]*)\s*kcal over\s*(\d[\d,]*)$/, function (m) { return 'زيادة ' + m[1] + ' سعرة عن ' + m[2]; }],
    [/^(\d+) of (\d+) glasses$/, function (m) { return m[1] + ' من ' + m[2] + ' كوباية'; }],
    [/^Hi (.+)$/, function (m) { return 'أهلاً ' + m[1]; }],
    [/^([\d.]+) g \u00b7 voice (\d+)s$/, function (m) { return m[1] + ' جم \u00b7 صوت ' + m[2] + ' ث'; }],
    [/^([\d.]+) \/ ([\d.]+) g$/, function (m) { return m[1] + ' / ' + m[2] + ' جم'; }],
    [/^([\d.]+) g$/, function (m) { return m[1] + ' جم'; }],
    [/^([\d.]+) ml$/, function (m) { return m[1] + ' مل'; }],
    [/^(\d[\d,]*)\s*kcal$/, function (m) { return m[1] + ' سعرة'; }],
    [/^Next: (.+)$/, function (m) { return 'الجاي: ' + m[1]; }],
    [/^(.+) Today (.+)$/, function (m) { return m[1] + ' النهاردة ' + m[2]; }],
    [/^(\d+) dishes? saved\./, function (m) { return m[1] + ' طبق محفوظ.'; }],
    [/^Added to (.+) \((.+)\)$/, function (m) { return 'اتضاف لـ' + m[1] + ' (' + m[2] + ')'; }],
    [/^Total (\d[\d,]*)$/, function (m) { return 'الإجمالي ' + m[1]; }],
    [/^Estimate: (.+) to (.+) kcal$/, function (m) { return 'التقدير: ' + m[1] + ' إلى ' + m[2] + ' سعرة'; }],
    [/^P (\d+) · C (\d+) · F (\d+)$/, function (m) { return 'ب ' + m[1] + ' · ك ' + m[2] + ' · د ' + m[3]; }],
    [/^Last (\d+) days?$/, function (m) { return 'آخر ' + m[1] + ' يوم'; }],
    [/^Daily average (\d[\d,]*) kcal\. Dashed line is your goal \((\d[\d,]*)\)\.$/, function (m) { return 'المتوسط اليومي ' + m[1] + ' سعرة. الخط المتقطع هو هدفك (' + m[2] + ').'; }],
    [/^Dishes · (\d+) items · (\d+) groups$/, function (m) { return 'الأطباق · ' + m[1] + ' صنف · ' + m[2] + ' مجموعة'; }],
    [/^Glass (\d+)$/, function (m) { return 'كوباية ' + m[1]; }],
    [/^Hide (.+)$/, function (m) { return 'اخفي ' + tr(m[1]); }],
    [/^Show (.+)$/, function (m) { return 'اظهر ' + tr(m[1]); }],
    [/^Add to (.+)$/, function (m) { return 'ضيف لـ' + tr(m[1]); }],
    [/^(\d+) out of 5$/, function (m) { return m[1] + ' من 5'; }],
    [/^kcal left of (\d[\d,]*)$/, function (m) { return 'سعرة فاضلة من ' + m[1]; }],
    [/^kcal over (\d[\d,]*)$/, function (m) { return 'سعرة زيادة عن ' + m[1]; }],
    [/^(\d+) items?$/, function (m) { var n = +m[1]; return m[1] + ' ' + (n >= 3 && n <= 10 ? 'أصناف' : 'صنف'); }],
    [/^Adding to (.+), as:$/, function (m) { return 'بيتضاف على ' + tr(m[1]) + '، على إنه:'; }],
    [/^([\d.]+) dishes? saved\./, function (m) { return m[1] + ' طبق محفوظ.'; }],
    [/^Removed (\d+) items?$/, function (m) { var n = +m[1]; return 'اتمسح ' + m[1] + ' ' + (n >= 3 && n <= 10 ? 'أصناف' : 'صنف'); }],
    [/^Re-read the phone state at (.+)\.$/, function (m) { return 'قريت حالة الموبايل تاني الساعة ' + m[1] + '.'; }],
    [/^It failed: (.+)$/, function (m) { return 'فشل: ' + m[1]; }],
    [/^Opened: (.+)$/, function (m) { return 'اتفتح: ' + tr(m[1]); }],
    [/^Last checked at (.+)\.$/, function (m) { return 'آخر تجربة الساعة ' + m[1] + '.'; }],
    [/^The key works\. (.+) answered\.\s+Checked at (.+)\.$/, function (m) { return 'المفتاح شغال. ' + m[1] + ' رد. اتجرب الساعة ' + m[2] + '.'; }],
    [/^(.+?)\s+Checked at (.+)\.$/, function (m) { return tr(m[1]) + ' اتجرب الساعة ' + m[2] + '.'; }],
    [/^(\d+) results? in all categories$/, function (m) { return m[1] + ' نتيجة في كل الأقسام'; }],
    [/^(.+) 15 minutes earlier$/, function (m) { return 'قبل ' + tr(m[1]) + ' بـ15 دقيقة'; }],
    [/^(.+) 15 minutes later$/, function (m) { return 'بعد ' + tr(m[1]) + ' بـ15 دقيقة'; }],
    [/^(.+) reminder time$/, function (m) { return 'وقت تذكير ' + tr(m[1]); }],
    [/^Remove (.+)$/, function (m) { return 'امسح ' + tr(m[1]); }],
    [/^Less of (.+)$/, function (m) { return 'أقل من ' + tr(m[1]); }],
    [/^More of (.+)$/, function (m) { return 'أكتر من ' + tr(m[1]); }],
    [/^Gemini answered with an error \((.+)\)\. Try again in a moment\.$/, function (m) { return 'Gemini رد بخطأ (' + m[1] + '). جرب تاني بعد لحظة.'; }]
  ];

  function tr(s) {
    if (L !== 'ar' || !s) return s;
    var k = s.trim();
    if (!k) return s;
    if (AR[k] !== undefined) return s.replace(k, AR[k]);
    for (var i = 0; i < ARP.length; i++) if (ARP[i][0].test(k)) return s.replace(k, ARP[i][1](k.match(ARP[i][0])));
    return s;
  }

  var busy = false;
  var ARRE = /[\u0600-\u06FF]/;
  var ORIG = new WeakMap(), ORIGA = new WeakMap();   /* the English each node started with, so switching back is exact */

  function fixText(node) {
    var t = node.nodeValue;
    if (t == null) return;
    if (L === 'ar') {
      if (ARRE.test(t) || !/[A-Za-z]/.test(t)) return;
      var n = tr(t);
      if (n !== t) { ORIG.set(node, t); node.nodeValue = n; }
      return;
    }
    var o = ORIG.get(node);
    if (o !== undefined && t !== o) node.nodeValue = o;
  }

  function fixAttr(node, a) {
    var v = node.getAttribute(a);
    if (v == null) return;
    var map = ORIGA.get(node);
    if (L === 'ar') {
      if (ARRE.test(v) || !/[A-Za-z]/.test(v)) return;
      var nv = tr(v);
      if (nv !== v) { map = map || {}; map[a] = v; ORIGA.set(node, map); node.setAttribute(a, nv); }
      return;
    }
    if (map && map[a] != null && v !== map[a]) node.setAttribute(a, map[a]);
  }

  function walkNode(node) {
    try {
      if (!node) return;
      if (node.nodeType === 3) { fixText(node); return; }
      if (node.nodeType !== 1) return;
      var tag = node.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE') return;
      if (node.getAttribute) { ['placeholder', 'title', 'aria-label'].forEach(function (a) { fixAttr(node, a); }); }
      for (var c = node.firstChild; c; c = c.nextSibling) walkNode(c);
    } catch (e) { }   /* one odd node must never stop the rest of the screen translating */
  }

  function walk() {
    if (busy) return;
    busy = true;
    try { walkNode(document.body); } catch (e) { }
    busy = false;
  }

  function apply() {
    document.documentElement.setAttribute('lang', L);
    document.documentElement.setAttribute('dir', L === 'ar' ? 'rtl' : 'ltr');
    try { document.documentElement.style.colorScheme = document.documentElement.getAttribute('data-theme') || 'dark'; } catch (e) { }
  }

  function repaint() {
    ['renderToday', 'renderProgress', 'renderProfile', 'renderSettings', 'renderAddCtx', 'renderManual', 'renderDiag', 'renderKey'].forEach(function (f) {
      try { if (typeof window[f] === 'function') window[f](); } catch (e) { }
    });
    try { if (window.onNotifPerm) window.onNotifPerm(true); } catch (e) { }
    setTimeout(walk, 30);
  }

  window.__L = function () { return L; };
  window.__t = tr;
  window.__translate = walk;
  window.__setLang = function (l) {
    L = (l === 'ar') ? 'ar' : 'en';
    tellPhone();
    try { localStorage.setItem('kl.lang', L); } catch (e) { }
    apply();
    if (L === 'ar') { setTimeout(function () { repaint(); walk(); }, 10); }
    else repaint();
    if (window.__langIcon) window.__langIcon();
  };

  function tellPhone(){try{if(window.AndroidApp&&AndroidApp.setLang)AndroidApp.setLang(L)}catch(e){}}
  apply();
  tellPhone();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { apply(); walk(); });
  else { apply(); walk(); }
  /* Only the parts of the page that changed are translated, not the whole document on every
     keystroke. Targets are collected and walked once, 10 ms later. */
  var pend = [], ptimer = 0;
  function flush() {
    ptimer = 0;
    if (busy) { ptimer = setTimeout(flush, 10); return; }
    var list = pend; pend = [];
    if (!list.length) return;
    busy = true;
    try {
      if (list.length > 200) walkNode(document.body);
      else for (var i = 0; i < list.length; i++) walkNode(list[i]);
    } catch (e) { }
    busy = false;
  }
  try {
    new MutationObserver(function (recs) {
      if (L !== 'ar' || busy) return;
      for (var i = 0; i < recs.length; i++) {
        var t = recs[i].target;
        if (!t) continue;
        if (t.nodeType === 3) t = t.parentNode;
        if (t && t.nodeType === 1 && pend.indexOf(t) < 0) pend.push(t);
      }
      if (!ptimer) ptimer = setTimeout(flush, 10);
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  } catch (e) { }
})();
