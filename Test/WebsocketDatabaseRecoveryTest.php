<?php
namespace GDO\LinkUUp\Test;

use GDO\DB\Database;
use GDO\LinkUUp\LUP_Websocket;
use GDO\Tests\TestCase;

final class WebsocketDatabaseRecoveryTest extends TestCase
{
	public function testTimerRecoversAfterMysqlIdleTimeout(): void
	{
		$db = Database::instance();
		$link = $db->getLink();
		if (!($link instanceof \mysqli))
		{
			$this->markTestSkipped('Requires a MySQL session with wait_timeout.');
		}
		$oldId = $link->thread_id;
		try
		{
			$link->query('SET SESSION wait_timeout = 1');
			sleep(3);
			$handler = new LUP_Websocket();
			$handler->timer();
			self::assertFalse(isset($db->link));
			$handler->timer();
			self::assertFalse(isset($db->link), 'No reconnect on every timer tick');
			sleep(6);
			$handler->timer();
			self::assertTrue(isset($db->link));
			self::assertNotSame($oldId, $db->getLink()->thread_id);
			self::assertSame('1', (string)$db->queryRead('SELECT 1')->fetch_row()[0]);
		}
		finally
		{
			$db->closeLink();
		}
	}
}
