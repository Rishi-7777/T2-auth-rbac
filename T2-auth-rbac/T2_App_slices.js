// T2: Build onboarding, authentication and role-based user flows
// Exact lines extracted from App_3.js (352 lines)

/* L0162 */   }
/* L0163 */ 
/* L0164 */   if (typeof value.seconds === 'number') {
/* L0165 */     return new Date(value.seconds * 1000).toLocaleDateString();
/* L0166 */   }
/* L0167 */ 
/* L0168 */   return 'Not specified';
/* L0169 */ };
/* L0170 */ 
/* L0325 */               updatedAt: serverTimestamp(),
/* L0326 */             },
/* L0327 */             { merge: true }
/* L0328 */           );
/* L0329 */         } else if (item.type === 'MARK_ATTENDANCE') {
/* L0330 */           await setDoc(doc(db, 'attendance', `${item.userId}_${item.date}`), {
/* L0331 */             userId: item.userId,
/* L0332 */             date: item.date,
/* L0333 */             status: 'Present',
/* L0334 */             createdAt: serverTimestamp(),
/* L0335 */           });
/* L0336 */         }
/* L0337 */       } catch (err) {
/* L0338 */         console.log('Sync retry later:', err);
/* L0339 */         remaining.push(item);
/* L0340 */       }
/* L0341 */     }
/* L0342 */ 
/* L0343 */     await saveCache(CACHE_KEYS.SYNC_QUEUE, remaining);
/* L0344 */     setPendingSyncCount(remaining.length);
/* L0345 */ 
/* L0346 */     if (queue.length > remaining.length) {
/* L0347 */       scheduleLocalNotification(
/* L0348 */         'Sync Complete',
/* L0349 */         `Synced ${queue.length - remaining.length} offline change(s) to the cloud.`
/* L0350 */       );
/* L0351 */     }
/* L0352 */   };
/* L0353 */ 
/* L0354 */   // Monitor network state and auto-sync when back online
/* L0355 */   useEffect(() => {
/* L0356 */     loadCache(CACHE_KEYS.SYNC_QUEUE, []).then(q => setPendingSyncCount(q.length));
/* L0357 */ 
/* L0358 */     const unsubscribe = NetInfo.addEventListener(state => {
/* L0359 */       const online = Boolean(state.isConnected && state.isInternetReachable !== false);
/* L0360 */       setIsOnline(online);
/* L0361 */       if (online) {
/* L0362 */         flushSyncQueue();
/* L0363 */       }
/* L0364 */     });
/* L0365 */ 
/* L0366 */     return unsubscribe;
/* L0367 */   }, []);
/* L0368 */ 
/* L0369 */   // ========================================
/* L0370 */   // AUTH STATE LISTENER
/* L0371 */   // ========================================
/* L0372 */ 
/* L0373 */   useEffect(() => {
/* L0374 */     const unsubscribe = onAuthStateChanged(auth, async (user) => {
/* L0375 */       if (user) {
/* L0376 */                try {
/* L0377 */           const profileRef = doc(db, 'students', user.uid);
/* L0378 */           let profile;
/* L0379 */ 
/* L0380 */           try {
/* L0381 */             const snap = await getDoc(profileRef);
/* L0382 */             if (snap.exists()) {
/* L0383 */               profile = snap.data();
/* L0384 */             } else {
/* L0385 */               const fallbackName =
/* L0386 */                 user.displayName || user.email?.split('@')[0] || 'Student';
/* L0387 */               profile = {
/* L0388 */                 uid: user.uid,
/* L0389 */                 name: fallbackName,
/* L0390 */                 email: user.email,
/* L0391 */                 role: 'student',
/* L0392 */               };
/* L0393 */               await setDoc(profileRef, {
/* L0394 */                 ...profile,
/* L0395 */                 createdAt: serverTimestamp(),
/* L0396 */               });
/* L0397 */             }
/* L0398 */             await saveCache(CACHE_KEYS.PROFILE, profile);
/* L0399 */           } catch (networkError) {
/* L0557 */       error => console.log('Attendance listener:', error)
/* L0558 */     );
/* L0559 */ 
/* L0560 */     return unsubscribe;
/* L0561 */   }, [screen, studentProfile?.uid, studentProfile?.role]);
/* L0562 */ 
/* L0563 */     useEffect(() => {
/* L0564 */     if (screen !== 'dashboard') return;
/* L0565 */     loadCache(CACHE_KEYS.TASKS, []).then(data => { if (data.length) setTasks(data); });
/* L0566 */     loadCache(CACHE_KEYS.LEARNING, {}).then(data => { if (Object.keys(data).length) setCompletedLessons(data); });
/* L0567 */     loadCache(CACHE_KEYS.ATTENDANCE, []).then(data => { if (data.length) setAttendance(data); });
/* L0568 */   }, [screen]);
/* L0569 */ 
/* L0570 */   // ========================================
/* L0571 */   // ADMIN INTERN LISTENER
/* L0572 */   // ========================================
/* L0573 */ 
/* L0574 */   useEffect(() => {
/* L0575 */     if (
/* L0576 */       screen !== 'dashboard' ||
/* L0577 */       studentProfile?.role !== 'admin'
/* L0578 */     ) {
/* L0579 */       return;
/* L0580 */     }
/* L0581 */ 
/* L0582 */     const unsubscribe = onSnapshot(
/* L0583 */       collection(db, 'students'),
/* L0584 */ 
/* L0585 */       snapshot => {
/* L0586 */         const list = snapshot.docs.map(item => ({
/* L0587 */           id: item.id,
/* L0588 */           ...item.data(),
/* L0589 */         }));
/* L0590 */ 
/* L0591 */         list.sort((a, b) =>
/* L0592 */           getDateSortValue(b.createdAt) -
/* L0593 */           getDateSortValue(a.createdAt)
/* L0594 */         );
/* L0595 */ 
/* L0596 */         setAllInterns(list);
/* L0597 */       },
/* L0598 */ 
/* L0599 */       error => {
/* L0600 */         console.log('Admin intern listener:', error);
/* L0601 */         Alert.alert('Admin Error', error.message);
/* L0602 */       }
/* L0603 */     );
/* L0604 */ 
/* L0605 */     return unsubscribe;
/* L0606 */   }, [screen, studentProfile?.role]);
/* L0607 */ 
/* L0608 */   // ========================================
/* L0609 */   // ADMIN TASK LISTENER
/* L0610 */   // ========================================
/* L0611 */ 
/* L0612 */   useEffect(() => {
/* L0613 */     if (
/* L0614 */       screen !== 'dashboard' ||
/* L0615 */       studentProfile?.role !== 'admin'
/* L0616 */     ) {
/* L0617 */       return;
/* L0618 */     }
/* L0619 */ 
/* L0620 */     const unsubscribe = onSnapshot(
/* L0621 */       collection(db, 'tasks'),
/* L0622 */ 
/* L0623 */       snapshot => {
/* L0624 */         const list = snapshot.docs.map(item => ({
/* L0625 */           id: item.id,
/* L0626 */           ...item.data(),
/* L0627 */         }));
/* L0628 */ 
/* L0629 */         list.sort((a, b) =>
/* L0630 */           getDateSortValue(b.createdAt) -
/* L0631 */           getDateSortValue(a.createdAt)
/* L0632 */         );
/* L0633 */ 
/* L0634 */         setAllTasks(list);
/* L0635 */       },
/* L0636 */ 
/* L0637 */       error => {
/* L0638 */         console.log('Admin task listener:', error);
/* L0639 */         Alert.alert('Admin Error', error.message);
/* L0640 */       }
/* L0641 */     );
/* L0642 */ 
/* L0643 */     return unsubscribe;
/* L0644 */   }, [screen, studentProfile?.role]);
/* L0645 */ 
/* L0646 */ 
/* L0647 */ 
/* L1027 */             } catch (error) {
/* L1028 */               Alert.alert('Delete Error', error.message);
/* L1029 */             }
/* L1030 */           },
/* L1031 */         },
/* L1032 */       ]
/* L1033 */     );
/* L1034 */   };
/* L1035 */ 
/* L1036 */   // ========================================
/* L1037 */   // LEARNING PROGRESS
/* L1038 */   // ========================================
/* L1039 */ 
/* L1040 */ 
/* L1041 */ const toggleLesson = async (courseId, lessonIndex) => {
/* L1042 */   const user = auth.currentUser;
/* L1043 */   if (!user) return;
/* L1044 */ 
/* L1045 */   const key = `${courseId}_${lessonIndex}`;
/* L1046 */ 
/* L1047 */   const updated = {
/* L1048 */     ...completedLessons,
/* L1049 */     [key]: !completedLessons[key],
/* L1050 */   };
/* L1051 */ 
/* L1052 */   setCompletedLessons(updated);
/* L1053 */   await saveCache(CACHE_KEYS.LEARNING, updated);
/* L1054 */ 
/* L1055 */   if (!isOnline) {
/* L1056 */     await enqueueSyncAction({
/* L1057 */       type: 'TOGGLE_LESSON',
/* L1058 */       userId: user.uid,
/* L1059 */       completedLessons: updated,
/* L1060 */     });
/* L1061 */ 
/* L1062 */     scheduleLocalNotification(
/* L1063 */       'Saved Offline',
/* L1064 */       'Learning progress will sync when internet returns.'
/* L1065 */     );
/* L1066 */     return;
/* L1067 */   }
/* L1068 */ 
/* L1069 */   try {
/* L1070 */     await setDoc(doc(db, 'learningProgress', user.uid), {
/* L1071 */       userId: user.uid,
/* L1072 */       completedLessons: updated,
/* L1073 */       updatedAt: serverTimestamp(),
/* L1074 */     }, { merge: true });
/* L1075 */   } catch (error) {
/* L1076 */     await enqueueSyncAction({
/* L1077 */       type: 'TOGGLE_LESSON',
/* L1078 */       userId: user.uid,
/* L1079 */       completedLessons: updated,
/* L1080 */     });
/* L1081 */   }
/* L1082 */ };
/* L1083 */ 
/* L1084 */ 
/* L1085 */   // ========================================
/* L1086 */   // ATTENDANCE
/* L1087 */   // ========================================
/* L1088 */ 
/* L1089 */  
/* L1090 */ const markAttendance = async () => {
/* L1091 */   const user = auth.currentUser;
/* L1092 */   if (!user) return;
/* L1093 */ 
/* L1094 */   const today = todayString();
/* L1095 */ 
/* L1096 */   if (attendance.some(item => dateToInputValue(item.date) === today)) {
/* L1097 */     Alert.alert('Already Marked', 'Attendance already recorded today.');
/* L1098 */     return;
/* L1099 */   }
/* L1100 */ 
/* L1101 */   const record = {
/* L1102 */     id: `${user.uid}_${today}`,
/* L1103 */     userId: user.uid,
/* L1104 */     date: today,
/* L1105 */     status: 'Present',
/* L1106 */   };
/* L1107 */ 
/* L1108 */   const updated = [record, ...attendance];
/* L1109 */ 
/* L1110 */   setAttendance(updated);
/* L1111 */   await saveCache(CACHE_KEYS.ATTENDANCE, updated);
/* L1112 */ 
/* L1113 */   if (!isOnline) {
/* L1114 */     await enqueueSyncAction({
/* L1115 */       type: 'MARK_ATTENDANCE',
/* L1116 */       userId: user.uid,
/* L1117 */       date: today,
/* L1118 */     });
/* L1119 */ 
/* L1120 */     scheduleLocalNotification(
/* L1121 */       'Attendance Saved',
/* L1122 */       'Attendance will sync when internet returns.'
/* L1123 */     );
/* L1124 */     return;
/* L1125 */   }
/* L1126 */ 
/* L1127 */   try {
/* L1128 */     await setDoc(doc(db, 'attendance', `${user.uid}_${today}`), {
/* L1129 */       userId: user.uid,
/* L1130 */       date: today,
/* L1131 */       status: 'Present',
/* L1132 */       createdAt: serverTimestamp(),
/* L1133 */     });
/* L1134 */   } catch (error) {
/* L1135 */     await enqueueSyncAction({
/* L1136 */       type: 'MARK_ATTENDANCE',
/* L1137 */       userId: user.uid,
/* L1138 */       date: today,
/* L1139 */     });
/* L1140 */   }
/* L1141 */ };
/* L1142 */ 
/* L1143 */ 
/* L1144 */   // ========================================
/* L1145 */   // LOGOUT
/* L1146 */   // ========================================
/* L1147 */ 
/* L1148 */   const logout = async () => {
/* L1149 */     try {
/* L1150 */       resetTaskForm();
/* L1151 */ 
/* L1152 */       setSelectedCourse(null);
/* L1153 */       setTab('Home');
/* L1154 */       setAdminTab('Overview');
/* L1155 */ 
/* L1156 */       await signOut(auth);
/* L1157 */ 
/* L1158 */     } catch (error) {
/* L1159 */       Alert.alert('Logout Error', error.message);
/* L1160 */     }
/* L1161 */   };
/* L1162 */ 
/* L1163 */   // ========================================
/* L1164 */   // STUDENT CALCULATIONS
/* L1165 */   // ========================================
/* L1166 */ 
/* L1167 */   const completedTasks = tasks.filter(
/* L1168 */     task => task.completed
/* L1169 */   ).length;
/* L1170 */ 
/* L1171 */   const pendingTasks = tasks.length - completedTasks;
/* L1172 */ 
/* L1345 */       <View
/* L1346 */         style={[
/* L1347 */           styles.statusBadge,
/* L1348 */           task.completed
/* L1349 */             ? styles.completedBadge
/* L1350 */             : styles.pendingBadge,
/* L1351 */         ]}
/* L1352 */       >
/* L1353 */         <Text
/* L1354 */           style={[
/* L1355 */             styles.statusBadgeText,
/* L1356 */             task.completed
/* L1357 */               ? styles.completedBadgeText
/* L1358 */               : styles.pendingBadgeText,
/* L1359 */           ]}
/* L1360 */         >
/* L1361 */           {task.completed ? 'DONE' : 'PENDING'}
/* L1362 */         </Text>
/* L1363 */       </View>
/* L1364 */     </View>
/* L1365 */   );
/* L1366 */ 
/* L1367 */   // ========================================
/* L1368 */   // ADMIN TASK CARD
/* L1369 */   // ========================================
/* L1370 */ 
/* L1371 */   const AdminTaskCard = ({ task }) => (
/* L1372 */     <View style={styles.adminTaskCard}>
/* L1373 */       <View style={{ flex: 1 }}>
/* L1374 */         <Text style={styles.taskName}>{task.title}</Text>
/* L1375 */ 
