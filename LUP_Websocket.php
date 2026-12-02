<?php
namespace GDO\LinkUUp;

use GDO\Core\GDO_DBException;
use GDO\Core\Logger;
use GDO\DB\Database;
use GDO\User\GDO_User;
use GDO\Websocket\Server\GWS_Commands;

// include 'LUP_Global.php';

final class LUP_Websocket extends GWS_Commands
{
	private float $nextProbeAt = 0.0;
	private bool $databaseUnavailable = false;

	public function init() {}

	public function connect(GDO_User $user)
	{
		LUP_Global::resetGPS($user);
// 		$this->deliverQueryMessages($user);
// 		$this->deliverQueryReadMessages($user);
	}

	public function disconnect(GDO_User $user) { LUP_Global::userQuit($user); }

	public function logout(GDO_User $user) { LUP_Global::userQuit($user); }

	public function timer()
	{
		$now = microtime(true);
		$db = Database::instance();
		if ($now >= $this->nextProbeAt)
		{
			try
			{
				$db->queryRead('SELECT 1');
			}
			catch (GDO_DBException $e)
			{
				$this->scheduleReconnect($db, $e, $now);
				return;
			}
			if ($this->databaseUnavailable)
			{
				Logger::logWebsocket('WebSocket database connection restored');
			}
			$this->databaseUnavailable = false;
			$this->nextProbeAt = $now + 60;
		}
		if ($this->databaseUnavailable)
		{
			return;
		}
		try
		{
			LUP_Global::flushDogBacklogs();
		}
		catch (GDO_DBException $e)
		{
			if (!in_array($e->errcode, [-1, 2006, 2013, 2055], true))
			{
				throw $e;
			}
			$this->scheduleReconnect($db, $e, $now);
		}
	}

	private function scheduleReconnect(Database $db, GDO_DBException $error, float $now): void
	{
		// Release both the Database handle and the driver's cached connection.
		$db->closeLink();
		if (!$this->databaseUnavailable)
		{
			Logger::logWebsocket('WebSocket database unavailable (code ' . $error->errcode . ')');
		}
		$this->databaseUnavailable = true;
		$this->nextProbeAt = $now + 5;
	}

// 	private function deliverQueryMessages(GDO_User $user)
// 	{
// 		$table = LUP_QueryMessage::table();
// 		$query = $table->select()->where("lupqm_delivered IS NULL AND lupqm_to=" . $user->getID());
// 		$result = $query->exec();
// 		while ($qmsg = $table->fetch($result))
// 		{
// 			if ($qmsg->deliver())
// 			{
// 				$payload = GWS_Message::payload(0x1109) . $qmsg->payloadStatus();
// 				GWS_Global::sendBinary($qmsg->getFromUser(), $payload);
// 			}
// 		}
// 	}

// 	private function deliverQueryReadMessages(GDO_User $user)
// 	{
// 		$table = LUP_QueryMessage::table();
// 		$query = $table->select()->where("lupqm_read IS NOT NULL AND lupqm_ack=0 AND lupqm_from=" . $user->getID());
// 		$result = $query->exec();
// 		while ($qmsg = $table->fetch($result))
// 		{
// 			$payload = GWS_Message::payload(0x1109) . $qmsg->payloadStatus();
// 			if (GWS_Global::sendBinary($user, $payload))
// 			{
// 				$qmsg->acknowledge();
// 			}
// 		}
// 	}
}
