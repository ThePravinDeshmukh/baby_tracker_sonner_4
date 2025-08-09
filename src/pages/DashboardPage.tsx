import React from 'react';
import { Link } from 'react-router-dom';
import { format, isToday } from 'date-fns';
import { Utensils, Baby, Bed, Clock, Pill } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const DashboardPage: React.FC = () => {
  const { state } = useAppContext();
  const { currentBaby, feedingSessions, diaperChanges, sleepSessions, medicationAdministrations } = state;

  if (!currentBaby) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30 flex items-center justify-center">
        <div className="text-center p-8">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-purple-500 rounded-2xl mx-auto flex items-center justify-center shadow-lg mb-6">
            <Baby size={40} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No Baby Profile Found</h2>
          <p className="text-gray-600">Please complete the onboarding process to get started.</p>
        </div>
      </div>
    );
  }

  // Get today's data
  const todayFeeds = feedingSessions.filter(session => 
    session.babyId === currentBaby.id && isToday(session.timestamp)
  );
  const todayDiapers = diaperChanges.filter(change => 
    change.babyId === currentBaby.id && isToday(change.timestamp)
  );
  const todaySleep = sleepSessions.filter(session => 
    session.babyId === currentBaby.id && isToday(session.startTime)
  );
  const todayMeds = medicationAdministrations.filter(med => 
    med.babyId === currentBaby.id && isToday(med.timestamp)
  );

  // Get last activities
  const lastFeed = feedingSessions
    .filter(session => session.babyId === currentBaby.id)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0];
    
  const lastDiaper = diaperChanges
    .filter(change => change.babyId === currentBaby.id)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0];
    
  const lastSleep = sleepSessions
    .filter(session => session.babyId === currentBaby.id)
    .sort((a, b) => b.startTime.getTime() - a.startTime.getTime())[0];

  const quickActions = [
    { icon: Utensils, label: 'Feed', path: '/feed?add=true', color: 'bg-green-500' },
    { icon: Baby, label: 'Diaper', path: '/diaper?add=true', color: 'bg-yellow-500' },
    { icon: Bed, label: 'Sleep', path: '/sleep?add=true', color: 'bg-blue-500' },
    { icon: Pill, label: 'Medicine', path: '/growth?add=true', color: 'bg-purple-500' },
  ];

  const todayActivities = [
    ...todayFeeds.map(feed => ({
      id: feed.id,
      type: 'feed',
      time: feed.timestamp,
      icon: Utensils,
      title: `${feed.type.charAt(0).toUpperCase() + feed.type.slice(1)}`,
      subtitle: feed.amount ? `${feed.amount}ml` : `${feed.duration}min`,
      color: 'text-green-600'
    })),
    ...todayDiapers.map(diaper => ({
      id: diaper.id,
      type: 'diaper',
      time: diaper.timestamp,
      icon: Baby,
      title: `${diaper.type.charAt(0).toUpperCase() + diaper.type.slice(1)} diaper`,
      subtitle: diaper.notes || '',
      color: 'text-yellow-600'
    })),
    ...todaySleep.map(sleep => ({
      id: sleep.id,
      type: 'sleep',
      time: sleep.startTime,
      icon: Bed,
      title: `${sleep.type.charAt(0).toUpperCase() + sleep.type.slice(1)} sleep`,
      subtitle: sleep.endTime ? 
        `${Math.round((sleep.endTime.getTime() - sleep.startTime.getTime()) / (1000 * 60))}min` :
        'In progress',
      color: 'text-blue-600'
    })),
    ...todayMeds.map(med => ({
      id: med.id,
      type: 'medicine',
      time: med.timestamp,
      icon: Pill,
      title: 'Medicine given',
      subtitle: med.dosageGiven,
      color: 'text-purple-600'
    })),
  ].sort((a, b) => b.time.getTime() - a.time.getTime());

  return (
    <div>
      {/* Baby Header */}
      <div>
        <div>
          <div>
            <Baby />
          </div>
          <div>
            <h2>{currentBaby.name}</h2>
            <p>Born {format(currentBaby.dateOfBirth, 'MMM d, yyyy')}</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3>
          <Utensils size={24} />
          Quick Add
        </h3>
        <div>
            {quickActions.map(({ icon: Icon, label, path }) => (
              <Link
                key={label}
                to={path}
              >
                <div>
                  <div>
                    <Icon />
                  </div>
                  <span>{label}</span>
                </div>
              </Link>
            ))}
          </div>
      </div>

      {/* Today's Summary */}
      <div>
        <h3>
          <Clock size={24} />
          Today's Summary
        </h3>
          <div>
            <div>
              <div>{todayFeeds.length}</div>
              <div>Feeds</div>
            </div>
            <div>
              <div>{todayDiapers.length}</div>
              <div>Diapers</div>
            </div>
            <div>
              <div>{todaySleep.length}</div>
              <div>Sleep sessions</div>
            </div>
            <div>
              <div>{todayMeds.length}</div>
              <div>Medicines</div>
            </div>
          </div>
      </div>

      {/* Last Activities */}
      <div>
        <h3>
          <Clock size={24} />
          Last Activities
        </h3>
          <div>
            {lastFeed && (
              <div>
                <div>
                  <div>
                    <Utensils />
                  </div>
                  <div>
                    <div>Last Feed</div>
                    <div>
                      {format(lastFeed.timestamp, 'h:mm a')} • {lastFeed.type}
                      {lastFeed.amount && ` • ${lastFeed.amount}ml`}
                    </div>
                  </div>
                  <Clock />
                </div>
              </div>
            )}
            
            {lastDiaper && (
              <div>
                <div>
                  <div>
                    <Baby />
                  </div>
                  <div>
                    <div>Last Diaper</div>
                    <div>
                      {format(lastDiaper.timestamp, 'h:mm a')} • {lastDiaper.type}
                    </div>
                  </div>
                  <Clock />
                </div>
              </div>
            )}
            
            {lastSleep && (
              <div>
                <div>
                  <div>
                    <Bed />
                  </div>
                  <div>
                    <div>Last Sleep</div>
                    <div>
                      {format(lastSleep.startTime, 'h:mm a')} • {lastSleep.type}
                      {lastSleep.endTime && ` • ${Math.round((lastSleep.endTime.getTime() - lastSleep.startTime.getTime()) / (1000 * 60))}min`}
                    </div>
                  </div>
                  <Clock />
                </div>
              </div>
            )}
          </div>
      </div>

      {/* Today's Timeline */}
      {todayActivities.length > 0 && (
        <div>
          <h3>
            <Clock size={24} />
            Today's Timeline
          </h3>
            <div>
              {todayActivities.slice(0, 5).map((activity) => (
                <div key={activity.id}>
                  <div>
                    <div>
                      <activity.icon />
                    </div>
                    <div>
                      <div>{activity.title}</div>
                      {activity.subtitle && (
                        <div>{activity.subtitle}</div>
                      )}
                    </div>
                    <div>
                      {format(activity.time, 'h:mm a')}
                    </div>
                  </div>
                </div>
              ))}
              {todayActivities.length > 5 && (
                <div>
                  <button>
                    View all {todayActivities.length} activities
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
    </div>
  );
};

export default DashboardPage;
